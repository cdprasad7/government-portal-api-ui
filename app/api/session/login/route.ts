// Copy to app/api/session/login/route.ts in each Next.js portal.
import { NextRequest, NextResponse } from "next/server";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";
const accessName = secure ? "__Host-aambu-access" : "aambu-access";
const refreshName = secure
  ? "__Host-aambu-refresh"
  : "aambu-refresh";

export async function POST(request: NextRequest) {
  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    return NextResponse.json({ error: "Server configuration missing" }, { status: 503 });
  }
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 422 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 422 });
  }
  const value = body as Record<string, unknown>;
  if (Object.keys(value).some((key) => !["username", "password"].includes(key)) ||
      typeof value.username !== "string" || typeof value.password !== "string") {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 422 });
  }
  const backend = await fetch(new URL("/api/v1/auth/login", apiBase), {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(value), cache: "no-store", signal: AbortSignal.timeout(10000),
  });
  if (!backend.ok) return NextResponse.json({ error: "Invalid credentials" }, { status: backend.status });
  const tokens = await backend.json();
  const csrf = crypto.randomUUID();
  const response = NextResponse.json({ authenticated: true, csrf_token: csrf });
  response.cookies.set(accessName, tokens.access_token, {
    httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: tokens.expires_in,
  });
response.cookies.set(refreshName, tokens.refresh_token, {
  httpOnly: true,
  secure,
  sameSite: "strict",
  path: "/",
  maxAge: 30 * 24 * 60 * 60,
});

response.headers.set("Cache-Control", "no-store");
  response.cookies.set("aambu-csrf", csrf, {
    httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
