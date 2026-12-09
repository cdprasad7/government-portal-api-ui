// Copy to app/api/bridge/[...path]/route.ts in each Next.js portal.
// Copy api_catalog.json beside this file and adjust the import path if needed.
import { NextRequest, NextResponse } from "next/server";
import catalog from "./api_catalog.json";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";
const accessName = secure ? "__Host-aambu-access" : "aambu-access";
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

function allowed(method: string, path: string): boolean {
  const entries = [...catalog.map((entry) => [entry.method, entry.path]), ...partnerManagement];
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
    if (request.headers.get("origin") !== request.nextUrl.origin ||
        !request.cookies.get("aambu-csrf")?.value ||
        request.headers.get("x-csrf-token") !== request.cookies.get("aambu-csrf")?.value) {
      return NextResponse.json({ error: "CSRF check failed" }, { status: 403 });
    }
  }
  const token = request.cookies.get(accessName)?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = request.method === "GET" ? undefined : await request.text();
  if (body && body.length > 65536) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  const backendUrl = new URL(path + request.nextUrl.search, apiBase);
  const forward = (access: string) => fetch(backendUrl, {
    method: request.method, cache: "no-store", signal: AbortSignal.timeout(10000),
    headers: { authorization: `Bearer ${access}`, ...(body ? { "content-type": "application/json" } : {}) },
    body,
  });
  const backend = await forward(token);
  const response = new NextResponse(await backend.arrayBuffer(), {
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
