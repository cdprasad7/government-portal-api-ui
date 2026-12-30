// Copy to app/api/bridge/[...path]/route.ts in each Next.js portal.
// Copy api_catalog.json beside this file and adjust the import path if needed.
import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/same-origin";
import { backendFetch } from "@/lib/backend-fetch";
import catalog from "./api_catalog.json";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";
const accessName = secure ? "__Host-aambu-gov-access" : "aambu-gov-access";
type Context = { params: Promise<{ path: string[] }> };
const partnerManagement = [
  ["POST", "/api/v1/service-accounts"],
  ["GET", "/api/v1/service-accounts"],
  ["PATCH", "/api/v1/service-accounts/{account_id}"],
  ["POST", "/api/v1/service-accounts/{account_id}/keys"],
  ["GET", "/api/v1/service-accounts/{account_id}/keys"],
  ["POST", "/api/v1/service-accounts/{account_id}/keys/{key_id}/rotate"],
  ["POST", "/api/v1/service-accounts/{account_id}/keys/{key_id}/revoke"],
  ["GET", "/api/v1/service-accounts/{account_id}/usage"],
];
const hoogwayEndpoints = [
  ["GET", "/api/v1/hoogway/calls"],
  ["GET", "/api/v1/hoogway/calls/{id}"],
  ["GET", "/api/v1/hoogway/calls/{id}/recording"],
  ["GET", "/api/v1/hoogway/batches/{id}"],
  ["GET", "/api/v1/hoogway/batches/{id}/calls"],
  ["GET", "/api/v1/hoogway/agents"],
  ["GET", "/api/v1/hoogway/agents/{id}"],
  ["GET", "/api/v1/hoogway/usage"],
  ["GET", "/api/v1/hoogway/recordings/{id}"],
];

function allowed(method: string, path: string): boolean {
  if (method === "GET" && path === "/api/v1/government/state-activity") return true;
  const entries = [...catalog.map((entry) => [entry.method, entry.path]), ...partnerManagement, ...hoogwayEndpoints];
  return entries.some(([entryMethod, entryPath]) => {
    if (entryMethod !== method || entryPath.startsWith("/api/v1/auth/")) return false;
    const pattern = "^" + entryPath.replace(/\{[^/}]+\}/g, "[^/]+") + "$";
    return new RegExp(pattern).test(path);
  });
}

async function handle(request: NextRequest, context: Context) {
  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    return NextResponse.json({ error: "Server configuration missing" }, { status: 503 });
  }
  const parts = (await context.params).path;
  if (!parts?.length || parts.some((part) => !part || part === "." || part === ".." || part.includes("/"))) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }
  const path = "/api/v1/" + parts.map(encodeURIComponent).join("/");
  if (!allowed(request.method, path)) return NextResponse.json({ error: "Route unavailable" }, { status: 404 });
  if (!["GET", "HEAD"].includes(request.method)) {
    if (!isSameOrigin(request) ||
        !request.cookies.get("aambu-gov-csrf")?.value ||
        request.headers.get("x-csrf-token") !== request.cookies.get("aambu-gov-csrf")?.value) {
      return NextResponse.json({ error: "CSRF check failed" }, { status: 403 });
    }
  }
  const token = request.cookies.get(accessName)?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = request.method === "GET" ? undefined : await request.text();
  if (body && body.length > 65536) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  if (process.env.AAMBU_LOCAL_ONLY === "1" &&
      /^\/api\/v1\/(?:hoogway(?:\/|$)|usage$|calls\/[^/]+\/(?:callback|cancel|recording)$)/.test(path)) {
    return NextResponse.json({ error: "External telephony is disabled for local tests" }, { status: 503 });
  }
  const backendUrl = new URL(path + request.nextUrl.search, apiBase);
  const forward = (access: string) => backendFetch(backendUrl, {
    method: request.method, cache: "no-store",
    headers: { authorization: `Bearer ${access}`, ...(body ? { "content-type": "application/json" } : {}) },
    body,
  });
  let backend: Response;
  try {
    backend = await forward(token);
  } catch (error) {
    const timeout = error instanceof Error && error.message.includes("timed out");
    const status = timeout ? 504 : 502;
    console.warn("Government API transport error", request.method, parts[0], status);
    return NextResponse.json({error: timeout ? "Backend request timed out" : "Backend unavailable"}, {status});

  }
  if (backend.status >= 500) console.warn("Government API upstream error",request.method,parts[0],backend.status);
  if ((backend.headers.get("content-type") ?? "").toLowerCase().includes("text/html")) {
    return NextResponse.json({ error: `Backend returned an HTML response (HTTP ${backend.status}). Check the backend service or proxy.` }, { status: 502 });
  }
  if (backend.status === 204 || backend.status === 205 || backend.status === 304) {
    return new NextResponse(null, { status: backend.status, headers: { "cache-control": "no-store" } });
  }
  let data: ArrayBuffer;
  try { data = await backend.arrayBuffer(); }
  catch { return NextResponse.json({ error: "Backend response could not be read" }, { status: 502 }); }
  const response = new NextResponse(data, {
    status: backend.status,
    headers: { "content-type": backend.headers.get("content-type") || "application/json",
               "cache-control": "no-store" },
  });
  return response;
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
