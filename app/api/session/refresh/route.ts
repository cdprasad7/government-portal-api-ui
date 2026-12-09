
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
  if (
    !apiBase ||
    (secure && !apiBase.startsWith("https://"))
  ) {
    return NextResponse.json(
      { error: "Backend configuration missing" },
      { status: 503 }
    );
  }

  if (
    request.headers.get("origin") !==
    request.nextUrl.origin
  ) {
    return NextResponse.json(
      { error: "Invalid origin" },
      { status: 403 }
    );
  }

  const csrf = request.cookies.get("aambu-csrf")?.value;

  if (
    !csrf ||
    request.headers.get("x-csrf-token") !== csrf
  ) {
    return NextResponse.json(
      { error: "CSRF check failed" },
      { status: 403 }
    );
  }

  const refreshToken =
    request.cookies.get(refreshName)?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { error: "Session expired" },
      { status: 401 }
    );
  }

  try {
    const backend = await fetch(
      new URL("/api/v1/auth/refresh", apiBase),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh_token: refreshToken,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!backend.ok) {
      return NextResponse.json(
        {
          error:
            backend.status === 401
              ? "Session expired"
              : "Session renewal failed",
        },
        { status: backend.status }
      );
    }

    const tokens = await backend.json();

    if (
      typeof tokens.access_token !== "string" ||
      typeof tokens.refresh_token !== "string" ||
      typeof tokens.expires_in !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid backend response" },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      authenticated: true,
      refreshed: true,
      expires_in: tokens.expires_in,
    });

    response.headers.set("Cache-Control", "no-store");

    response.cookies.set(
      accessName,
      tokens.access_token,
      {
        httpOnly: true,
        secure,
        sameSite: "strict",
        path: "/",
        maxAge: tokens.expires_in,
      }
    );

    response.cookies.set(
      refreshName,
      tokens.refresh_token,
      {
        httpOnly: true,
        secure,
        sameSite: "strict",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      }
    );

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to renew session" },
      { status: 503 }
    );
  }
}
