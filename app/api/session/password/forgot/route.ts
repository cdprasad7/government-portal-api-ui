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
      Object.keys(body).some((key) => key !== "username") ||
      typeof body.username !== "string" || body.username.trim().length < 3 || body.username.length > 150) {
    return NextResponse.json({ error: "Enter a valid username or email." }, { status: 422 });
  }

  try {
    const backend = await fetch(new URL("/api/v1/auth/password/forgot", apiBase), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: body.username.trim() }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!backend.ok) {
      return NextResponse.json(
        { error: backend.status === 503 ? "Password reset delivery is unavailable. Please try again later." : "Unable to request a reset link." },
        { status: backend.status },
      );
    }
    return NextResponse.json({ status: "if_account_exists_email_sent" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to connect to the server. Please try again." }, { status: 502 });
  }
}
