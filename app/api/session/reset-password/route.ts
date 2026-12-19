import type { NextRequest } from "next/server";
import { forwardPublic } from "@/lib/server-session";

export const POST = (request: NextRequest) => forwardPublic(request, "auth/password/reset", ["token", "new_password"]);
