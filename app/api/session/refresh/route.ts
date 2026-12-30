import {backendFetch} from "@/lib/backend-fetch";

import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/same-origin";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";

const accessName = secure
  ? "__Host-aambu-gov-access"
  : "aambu-gov-access";

const refreshName = secure
  ? "__Host-aambu-gov-refresh"
  : "aambu-gov-refresh";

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

  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Invalid origin" },
      { status: 403 }
    );
  }

  const csrf = request.cookies.get("aambu-gov-csrf")?.value;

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
    const backend = await backendFetch(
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

      }
    );

    if (!backend.ok) {
      const errRes = NextResponse.json(
        {
          error:
            backend.status === 401
              ? "Session expired"
              : "Session renewal failed",
        },
        { status: backend.status }
      );
      if (backend.status === 401) {
        errRes.cookies.set(accessName, "", { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 0 });
        errRes.cookies.set(refreshName, "", { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 0 });
        errRes.cookies.set("aambu-gov-csrf", "", { httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: 0 });
      }
      return errRes;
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
