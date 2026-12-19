import { NextRequest, NextResponse } from "next/server";
import { ACCESS, REFRESH, backendBase, callBackend, clearSession, csrfOk, fail, renew } from "@/lib/server-session";

export async function POST(request: NextRequest) {
  if (!csrfOk(request)) return fail("CSRF check failed", 403);
  const base = backendBase();
  if (base) {
    try {
      const refresh = request.cookies.get(REFRESH)?.value;
      const token = request.cookies.get(ACCESS)?.value ?? (refresh ? (await renew(base, refresh))?.access_token : undefined);
      if (token) await callBackend(base, "auth/logout", { method: "POST" }, token);
    } catch { /* the cookies are cleared either way */ }
  }
  return clearSession(NextResponse.json({ ok: true }));
}
