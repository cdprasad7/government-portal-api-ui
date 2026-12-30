"use client";
import {isGovAdminRole} from "@/lib/session";
import { createContext, useContext, type ReactNode } from "react";
import { attention, gov, useLoad, type Attention, type Me, type Staff } from "@/lib/gov-data";

export type Account = Me & Staff["data"];
type Ctx = { me: Account | null; isAdmin: boolean; alerts: Attention[] | null; alertsError: string; reloadMe: () => Promise<void> };
const C = createContext<Ctx>({ me: null, isAdmin: false, alerts: null, alertsError: "", reloadMe: async () => {} });
export const useSession = () => useContext(C);

/** The signed-in account, plus the items that need action (refreshed every minute). */
export function GovSession({ children }: { children: ReactNode }) {
  const account = useLoad(async () => {
    const me = await gov.me();
    /* Some backend versions return only the login fields from /me; the staff record has the name and contact details. */
    const profile = (await gov.staff().catch(() => [])).find((s) => s.id === me.id)?.data;
    return { ...profile, ...Object.fromEntries(Object.entries(me).filter(([, v]) => v != null)) } as Account;
  });
  const alerts = useLoad(attention, "", 60);
  return <C.Provider value={{ me: account.data, isAdmin: isGovAdminRole(account.data?.role), alerts: alerts.data, alertsError: alerts.error, reloadMe: account.reload }}>{children}</C.Provider>;
}
