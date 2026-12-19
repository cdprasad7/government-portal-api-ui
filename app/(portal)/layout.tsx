import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GovSession } from "@/components/gov-session";
import { GovShell } from "@/components/gov-shell";
import { ACCESS, REFRESH } from "@/lib/server-session";

/* Sends signed-out visitors to the login page. The API checks the session itself on every request. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const jar = cookies();
  if (!jar.has(ACCESS) && !jar.has(REFRESH)) redirect("/login");
  return <GovSession><GovShell>{children}</GovShell></GovSession>;
}
