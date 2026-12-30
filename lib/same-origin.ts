import type { NextRequest } from "next/server";

export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  // A TLS reverse proxy may expose a loopback nextUrl. Require the public Host too.
  if (process.env.NODE_ENV === "production" && origin === "https://government-aambu.in") {
    return request.headers.get("host")?.toLowerCase() === "government-aambu.in";
  }
  if (origin === request.nextUrl.origin) return true;
  // Next's development server can normalize nextUrl to its bind address.
  // Compare the browser's origin to the actual Host only in development.
  if (process.env.NODE_ENV !== "development") return false;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "http:" && parsed.host === request.headers.get("host") && parsed.origin === origin;
  } catch { return false; }
}
