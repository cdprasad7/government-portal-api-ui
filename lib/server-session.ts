/* Server-only helpers shared by the /api/session and /api/bridge routes.
   Tokens stay in HttpOnly cookies; the browser never sees them. Cookie names differ from the
   Hospital Portal so both can run on the same host. */
import { NextRequest, NextResponse } from "next/server";

export const secure = process.env.NODE_ENV === "production";
const prefix = secure ? "__Host-" : "";
export const ACCESS = `${prefix}aambu-gov-access`;
export const REFRESH = `${prefix}aambu-gov-refresh`;
export const CSRF = "aambu-gov-csrf";
const SESSION_SECONDS = 12 * 60 * 60;

export type Tokens = { access_token: string; refresh_token?: string; expires_in?: number };

export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Backend origin, or null when it is missing or not HTTPS in production. */
export function backendBase() {
  const base = process.env.AAMBU_FASTAPI_URL;
  return base && (!secure || base.startsWith("https://")) ? base : null;
}

export function callBackend(base: string, path: string, init: RequestInit = {}, token?: string) {
  return fetch(new URL(`/api/v1/${path}`, base), {
    ...init,
    headers: { ...(init.body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
}

/** Compares hosts rather than full origins so it also works behind an HTTPS proxy. */
export function sameOrigin(request: NextRequest) {
  try { return new URL(request.headers.get("origin") ?? "").host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host")); }
  catch { return false; }
}
export function csrfOk(request: NextRequest) {
  const cookie = request.cookies.get(CSRF)?.value;
  return sameOrigin(request) && !!cookie && request.headers.get("x-csrf-token") === cookie;
}

export function setTokens(response: NextResponse, tokens: Tokens) {
  const base = { httpOnly: true, secure, sameSite: "strict", path: "/" } as const;
  response.cookies.set(ACCESS, tokens.access_token, { ...base, maxAge: tokens.expires_in ?? 900 });
  if (tokens.refresh_token) response.cookies.set(REFRESH, tokens.refresh_token, { ...base, maxAge: SESSION_SECONDS });
}
export function setCsrf(response: NextResponse) {
  response.cookies.set(CSRF, crypto.randomUUID(), { httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
}
export function clearSession(response: NextResponse) {
  for (const name of [ACCESS, REFRESH, CSRF]) response.cookies.set(name, "", { secure, path: "/", maxAge: 0 });
  return response;
}

/* The backend rotates refresh tokens and ends the whole session if one is used twice. A page loads
   several lists at once, so requests holding the same token must share a single renewal. */
const renewals = new Map<string, Promise<Tokens | null>>();
export function renew(base: string, refreshToken: string): Promise<Tokens | null> {
  const running = renewals.get(refreshToken);
  if (running) return running;
  const job = callBackend(base, "auth/refresh", { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) })
    .then(async (r) => {
      if (r.ok) return (await r.json()) as Tokens;
      if (r.status === 401) return null;
      throw new Error("Renewal unavailable");
    });
  renewals.set(refreshToken, job);
  const forget = () => renewals.delete(refreshToken);
  job.then(() => setTimeout(forget, 60_000).unref?.(), forget);
  return job;
}

/** Forwards a small JSON body to a public auth endpoint after checking its exact fields. */
export async function forwardPublic(request: NextRequest, path: string, fields: string[]) {
  const base = backendBase();
  if (!base) return fail("Backend is not configured", 503);
  if (!sameOrigin(request)) return fail("Invalid origin", 403);
  const body = await readFields(request, fields);
  if (!body) return fail("Invalid request", 422);
  try {
    const r = await callBackend(base, path, { method: "POST", body: JSON.stringify(body) });
    return new NextResponse(await r.arrayBuffer(), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch { return fail("Backend unavailable", 502); }
}

/** Returns the body only if it has exactly these string fields. */
export async function readFields(request: NextRequest, fields: string[]): Promise<Record<string, string> | null> {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const data = body as Record<string, unknown>;
  if (Object.keys(data).length !== fields.length || fields.some((f) => typeof data[f] !== "string")) return null;
  return data as Record<string, string>;
}
