import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/same-origin";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";
const accessName = secure ? "__Host-aambu-gov-access" : "aambu-gov-access";
const refreshName = secure ? "__Host-aambu-gov-refresh" : "aambu-gov-refresh";
const governmentRoles = new Set(["gov_user", "super_admin", "government_officer", "government_admin"]);

export async function POST(request: NextRequest) {
  if (!apiBase || (secure && !apiBase.startsWith("https://"))) return NextResponse.json({ error: "Server configuration missing" }, { status: 503 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 422 }); }
  if (typeof body.challenge_id !== "string" || typeof body.code !== "string" || !/^\d{6}$/.test(body.code)) return NextResponse.json({ error: "Enter the 6-digit verification code" }, { status: 422 });
  try {
    const verified = await fetch(new URL("/api/v1/auth/otp/verify", apiBase), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ challenge_id: body.challenge_id, code: body.code }), cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!verified.ok) return NextResponse.json({ error: "Invalid or expired code" }, { status: verified.status });
    const tokens = await verified.json();
    if (typeof tokens.access_token !== "string" || typeof tokens.refresh_token !== "string") return NextResponse.json({ error: "Invalid authentication response" }, { status: 502 });
    const meResponse = await fetch(new URL("/api/v1/me", apiBase), { headers: { authorization: `Bearer ${tokens.access_token}` }, cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!meResponse.ok) return NextResponse.json({ error: "Unable to verify account" }, { status: 502 });
    const me = await meResponse.json();
    if (!governmentRoles.has(String(me.role ?? "").toLowerCase()) || !me.active) return NextResponse.json({ error: "Government account required" }, { status: 403 });
    const csrf = crypto.randomUUID();
    const response = NextResponse.json({ authenticated: true, csrf_token: csrf });
    response.cookies.set(accessName, tokens.access_token, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: tokens.expires_in });
    response.cookies.set(refreshName, tokens.refresh_token, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 30 * 24 * 60 * 60 });
    response.cookies.set("aambu-gov-csrf", csrf, { httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: tokens.expires_in });
    return response;
  } catch { return NextResponse.json({ error: "Backend unavailable" }, { status: 502 }); }
}
