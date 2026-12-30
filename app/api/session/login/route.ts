// Copy to app/api/session/login/route.ts in each Next.js portal.
import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/same-origin";
import { backendFetch } from "@/lib/backend-fetch";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";
const accessName = secure ? "__Host-aambu-gov-access" : "aambu-gov-access";
const refreshName = secure
  ? "__Host-aambu-gov-refresh"
  : "aambu-gov-refresh";
const governmentRoles = new Set(["gov_user", "super_admin", "government_officer", "government_admin"]);

export async function POST(request: NextRequest) {
  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    return NextResponse.json({ error: "Server configuration missing" }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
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
  let backend: Response;
  if (String(value.username).trim().toLowerCase().endsWith("@demo.invalid")) {
    return NextResponse.json({ error: "Use an authorized account" }, { status: 422 });
  }
  try { backend = await backendFetch(new URL("/api/v1/auth/login", apiBase), {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(value), cache: "no-store",
  }); } catch { return NextResponse.json({ error: "The backend is unavailable or took too long to respond. Please try again." }, { status: 503 }); }
  if (!backend.ok) return NextResponse.json({ error: backend.status === 401 ? "Invalid credentials" : backend.status === 429 ? "Too many login attempts. Please try again later." : "The backend could not complete sign-in. Please try again." }, { status: backend.status });
  let tokens: Record<string, unknown>;
  try { tokens = await backend.json(); } catch { return NextResponse.json({ error: "The backend returned an invalid sign-in response." }, { status: 502 }); }
  if (tokens.mfa_required === true && typeof tokens.challenge_id === "string") {
    return NextResponse.json({ mfa_required: true, challenge_id: tokens.challenge_id, channel: tokens.channel });
  }
  if (typeof tokens.access_token !== "string" || typeof tokens.refresh_token !== "string") {
    return NextResponse.json({ error: "Invalid authentication response" }, { status: 502 });
  }
  let me: Record<string, unknown>;
  if (tokens.user && typeof tokens.user === "object" && !Array.isArray(tokens.user)) {
    me = tokens.user as Record<string, unknown>;
  } else {
    let meResponse: Response;
    try { meResponse = await backendFetch(new URL("/api/v1/me", apiBase), {
      headers: { authorization: `Bearer ${tokens.access_token}` }, cache: "no-store",
    }); } catch { return NextResponse.json({ error: "Signed in, but the backend took too long to verify your account. Please try again." }, { status: 503 }); }
    if (!meResponse.ok) return NextResponse.json({ error: "Unable to verify account" }, { status: 502 });
    try { me = await meResponse.json(); } catch { return NextResponse.json({ error: "The backend returned an invalid account response." }, { status: 502 }); }
  }
  if (!governmentRoles.has(String(me.role ?? "").toLowerCase()) || !me.active) {
    await backendFetch(new URL("/api/v1/auth/logout", apiBase), { method: "POST", headers: { authorization: `Bearer ${tokens.access_token}` } }).catch(() => undefined);
    return NextResponse.json({ error: "Government account required" }, { status: 403 });
  }
  const csrf = crypto.randomUUID();
  const response = NextResponse.json({ authenticated: true, csrf_token: csrf });
  response.cookies.set(accessName, tokens.access_token, {
    httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: typeof tokens.expires_in === "number" ? tokens.expires_in : undefined,
  });
response.cookies.set(refreshName, tokens.refresh_token, {
  httpOnly: true,
  secure,
  sameSite: "strict",
  path: "/",
  maxAge: 30 * 24 * 60 * 60,
});

response.headers.set("Cache-Control", "no-store");
  response.cookies.set("aambu-gov-csrf", csrf, {
    httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
