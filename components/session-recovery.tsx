"use client";

import { useEffect, useState } from "react";
import { refreshSession } from "@/lib/session";

export function SessionRecovery() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let mounted = true;
    async function recover() {
      try {
        const last = Number(sessionStorage.getItem("gov-recovery"));
        if (Date.now() - last < 15000) throw new Error("Repeated recovery");
        const valid = await refreshSession();
        if (!mounted) return;
        if (!valid) return window.location.replace("/login");
        sessionStorage.setItem("gov-recovery", String(Date.now()));
        window.location.reload();
      } catch {
        if (mounted) setFailed(true);
      }
    }
    void recover();
    return () => { mounted = false; };
  }, []);
  return <main role="status" style={{ padding: 32 }}>
    {failed ? <>Unable to verify your session. <button onClick={() => {
      sessionStorage.removeItem("gov-recovery");
      window.location.reload();
    }}>Try again</button></> : "Checking your session?"}
  </main>;
}
