import { NextRequest, NextResponse } from "next/server";
import { ACCESS, REFRESH, backendBase, callBackend, clearSession, csrfOk, fail, renew, setTokens, type Tokens } from "@/lib/server-session";

/* Only the calls this portal makes are forwarded. The backend still checks role and district. */
const ROUTES: [string, RegExp][] = [
  ["GET", /^government\/(incidents|fleet-map|hospital-capacity|driver-performance|audit-logs|access-logs)$/],
  ["GET", /^government\/reports(\/[^/]+)?$/], ["POST", /^government\/reports$/],
  ["GET", /^government\/staff$/], ["POST", /^government\/staff$/],
  ["GET", /^trips\/[^/]+(\/telemetry\/latest)?$/], ["POST", /^trips$/],
  ["GET", /^hospitals(\/[^/]+(\/beds)?)?$/], ["POST", /^hospitals$/],
  ["GET", /^hospitals\/applications\/[^/]+$/], ["POST", /^hospitals\/applications\/[^/]+\/review$/],
  ["GET", /^ambulances(\/[^/]+(\/health-checks)?)?$/], ["POST", /^ambulances$/],
  ["GET", /^drivers\/[^/]+\/attendance$/],
  ["GET", /^onboarding\/(ambulance|driver)-applications(\/[^/]+)?$/], ["POST", /^onboarding\/(ambulance|driver)-applications\/[^/]+\/review$/],
  ["GET", /^(districts|roles|system-config|notifications)$/],
  ["PATCH", /^system-config\/[^/]+$/],
  ["GET", /^me$/], ["PATCH", /^me$/], ["POST", /^auth\/password\/change$/],
];

async function handle(request: NextRequest, { params }: { params: { path: string[] } }) {
  const base = backendBase();
  if (!base) return fail("Backend is not configured", 503);
  let parts: string[];
  try { parts = params.path.map(decodeURIComponent); } catch { return fail("Invalid path", 400); }
  if (parts.some((p) => !p || p === "." || p === ".." || /[\\/]/.test(p))) return fail("Invalid path", 400);
  const path = parts.map(encodeURIComponent).join("/");
  if (!ROUTES.some(([method, pattern]) => method === request.method && pattern.test(path))) return fail("Route unavailable", 404);
  if (request.method !== "GET" && !csrfOk(request)) return fail("CSRF check failed", 403);
  const body = request.method === "GET" ? undefined : await request.text();
  if (body && body.length > 65536) return fail("Payload too large", 413);

  const refresh = request.cookies.get(REFRESH)?.value;
  let access = request.cookies.get(ACCESS)?.value;
  let renewed: Tokens | null = null;
  const signedOut = () => clearSession(fail("Session expired", 401));
  try {
    if (!access && refresh) { renewed = await renew(base, refresh); access = renewed?.access_token; }
    if (!access) return signedOut();
    const send = () => callBackend(base, path + request.nextUrl.search, { method: request.method, body }, access);
    let result = await send();
    if (result.status === 401 && refresh && !renewed) {
      renewed = await renew(base, refresh);
      if (!renewed) return signedOut();
      access = renewed.access_token;
      result = await send();
    }
    if (result.status === 401) return signedOut();
    const headers = { "content-type": result.headers.get("content-type") ?? "application/json", "cache-control": "no-store" };
    const response = new NextResponse(result.status === 204 ? null : await result.arrayBuffer(), { status: result.status, headers });
    if (renewed) setTokens(response, renewed);
    return response;
  } catch { return fail("Could not reach the AAMBU server", 502); }
}
export { handle as GET, handle as POST, handle as PATCH };
