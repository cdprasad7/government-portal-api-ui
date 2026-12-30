import { GovSession } from "@/components/gov-session";
import { backendFetch } from "@/lib/backend-fetch";

import { SessionRecovery } from "@/components/session-recovery";
import { GovShell } from "@/components/gov-shell";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const secure = process.env.NODE_ENV === "production";

  const accessName = secure
    ? "__Host-aambu-gov-access"
    : "aambu-gov-access";

  const cookieStore = await cookies();
  const token = cookieStore.get(accessName)?.value;

  const recovery = <SessionRecovery />;
  if (!token && cookieStore.has(secure ? "__Host-aambu-gov-refresh" : "aambu-gov-refresh")) return recovery;
  if (!token) {
    redirect("/login");
  }

  const apiBase = process.env.AAMBU_FASTAPI_URL;

  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    throw new Error("Backend configuration missing.");
  }

  const response = await backendFetch(
    new URL("/api/v1/me", apiBase),
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  ).catch(() => null);

  if (!response || response.status === 401 || response.status >= 500) return recovery;
  if (response.status === 403) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new Error("Unable to verify your session.");
  }

  const user = await response.json();

  const normalizedRole = typeof user.role === "string" ? user.role.toLowerCase() : "";
  if (
    !["gov_user", "super_admin", "government_officer", "government_admin"].includes(normalizedRole) ||
    !user.active
  ) {
    redirect("/login");
  }

  return <GovSession><GovShell>{children}</GovShell></GovSession>;
}
