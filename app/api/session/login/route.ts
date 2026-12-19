import { NextRequest, NextResponse } from "next/server";
import { backendBase, callBackend, fail, readFields, sameOrigin, setCsrf, setTokens, type Tokens } from "@/lib/server-session";

export async function POST(request: NextRequest) {
  const base = backendBase();
  if (!base) return fail("Backend is not configured", 503);
  if (!sameOrigin(request)) return fail("Invalid origin", 403);
  const body = await readFields(request, ["username", "password"]);
  if (!body) return fail("Enter your username and password", 422);
  try {
    const login = await callBackend(base, "auth/login", { method: "POST", body: JSON.stringify(body) });
    if (!login.ok) return fail(login.status === 429 ? "Too many login attempts. Try again in 15 minutes." : login.status < 500 ? "Incorrect username or password" : "Sign in is unavailable right now", login.status);
    const tokens = (await login.json()) as Tokens;
    const account = await callBackend(base, "me", {}, tokens.access_token);
    if (!account.ok) return fail("Unable to load your account", 502);
    const me = await account.json();
    if (!["government_admin", "government_officer"].includes(me.role)) {
      await callBackend(base, "auth/logout", { method: "POST" }, tokens.access_token).catch(() => undefined);
      return fail("This portal is for government accounts only", 403);
    }
    const response = NextResponse.json({ ok: true });
    setTokens(response, tokens); setCsrf(response);
    return response;
  } catch { return fail("Could not reach the AAMBU server", 502); }
}
