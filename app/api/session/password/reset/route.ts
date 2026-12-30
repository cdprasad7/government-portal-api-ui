import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/same-origin";

const apiBase = process.env.AAMBU_FASTAPI_URL;
const secure = process.env.NODE_ENV === "production";

export async function POST(request: NextRequest) {
  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    return NextResponse.json({ error: "Password reset is unavailable." }, { status: 503 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return NextResponse.json({ error: "Invalid input" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 422 });
  }
  if (!body || Array.isArray(body) || typeof body !== "object" ||
      Object.keys(body).some((key) => !["token", "new_password"].includes(key)) ||
      typeof body.token !== "string" || body.token.length < 16 || body.token.length > 256 ||
      typeof body.new_password !== "string" || body.new_password.length < 12 || body.new_password.length > 256) {
    return NextResponse.json({ error: "Invalid or incomplete reset request." }, { status: 422 });
  }

  try {
    const backend = await fetch(new URL("/api/v1/auth/password/reset", apiBase), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: body.token, new_password: body.new_password }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!backend.ok) {
      return NextResponse.json(
        { error: backend.status === 401 ? "This reset link is invalid or expired." : backend.status === 422 ? "Password does not meet the requirements or was used before." : "Unable to reset the password." },
        { status: backend.status },
      );
    }
    return NextResponse.json({ status: "password_reset" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to connect to the server. Please try again." }, { status: 502 });
  }
}
