"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui";
import { AuthCard, BackToLogin } from "@/components/auth-card";

export default function VerifyPage() {
  const router = useRouter();
  const [d, setD] = useState<string[]>(["", "", "", "", "", ""]);
  const [err, setErr] = useState(""); const [ok, setOk] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { if (!ok) return; const t = setTimeout(() => router.push("/dashboard"), 1400); return () => clearTimeout(t); }, [ok, router]);
  const set = (i: number, v: string) => { const x = v.replace(/\D/g, "").slice(-1); setD((a) => a.map((y, k) => (k === i ? x : y))); setErr(""); if (x && i < 5) refs.current[i + 1]?.focus(); };
  const paste = (e: React.ClipboardEvent) => { const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); if (!t) return; e.preventDefault(); setD(Array.from({ length: 6 }, (_, k) => t[k] ?? "")); refs.current[Math.min(t.length, 5)]?.focus(); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!d.every(Boolean)) return setErr("Enter the complete 6-digit code.");
    const challenge_id = sessionStorage.getItem("aambu-gov-login-challenge");
    if (!challenge_id) return setErr("Your verification session has expired. Please sign in again.");
    try {
      const response = await fetch("/api/session/verify-otp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ challenge_id, code: d.join("") }) });
      const result = await response.json();
      if (!response.ok || !result.authenticated) return setErr(result.error || "Invalid or expired code.");
      sessionStorage.removeItem("aambu-gov-login-challenge");
      setOk(true);
    } catch { setErr("Unable to verify the code. Please try again."); }
  };
  if (ok) return <AuthCard icon="success" tone="green" title="Verified" lead="Identity confirmed. Opening the Control Room Dashboard…"><div className="loadbar"><i /></div></AuthCard>;
  return (
    <AuthCard icon="security" title="Two-step verification" lead="Enter the 6-digit code sent to your registered contact.">
      <form className="col" style={{ gap: 14 }} onSubmit={submit} noValidate>
        <div className="otp" onPaste={paste}>{d.map((v, i) => <input key={i} ref={(el) => { refs.current[i] = el; }} className="input" inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1} value={v} autoFocus={i === 0} aria-label={`Digit ${i + 1}`} aria-invalid={!!err} onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => e.key === "Backspace" && !v && i > 0 && refs.current[i - 1]?.focus()} />)}</div>
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="danger" block type="submit">Verify &amp; continue</Btn>
        <p className="flow-note">A new verification code cannot be requested from this screen. If this code expires, return to login and sign in again.</p>
        <BackToLogin />
      </form>
    </AuthCard>
  );
}
