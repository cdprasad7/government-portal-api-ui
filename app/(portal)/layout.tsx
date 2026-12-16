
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

  if (!token) {
    redirect("/login");
  }

  const apiBase = process.env.AAMBU_FASTAPI_URL;

  if (!apiBase || (secure && !apiBase.startsWith("https://"))) {
    throw new Error("Backend configuration missing.");
  }

  const response = await fetch(
    new URL("/api/v1/me", apiBase),
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    }
  );

  if (response.status === 401 || response.status === 403) {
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

  return <GovShell>{children}</GovShell>;
}
