
import { NextRequest, NextResponse } from "next/server";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";

const accessName = secure
  ? "__Host-aambu-access"
  : "aambu-access";

const refreshName = secure
  ? "__Host-aambu-refresh"
  : "aambu-refresh";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json(
      { error: "Invalid origin" },
      { status: 403 }
    );
  }

  const token = request.cookies.get(accessName)?.value;

  let backendRevoked = false;

  if (
    token &&
    apiBase &&
    (!secure || apiBase.startsWith("https://"))
  ) {
    try {
      const backend = await fetch(
        new URL("/api/v1/auth/logout", apiBase),
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        }
      );

      backendRevoked = backend.ok;
    } catch {
      backendRevoked = false;
    }
  }

  const response = NextResponse.json({
    success: true,
    backend_revoked: backendRevoked,
    message: backendRevoked
      ? "Session revoked successfully"
      : "Local session cleared; backend revocation not confirmed",
  });

  response.headers.set("Cache-Control", "no-store");

  response.cookies.set(accessName, "", {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set(refreshName, "", {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set("aambu-csrf", "", {
    httpOnly: false,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return response;
}
