"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui";
import { AuthCard, BackToLogin } from "@/components/auth-card";

export default function VerifyPage() {
  const router = useRouter();
  const [d, setD] = useState<string[]>(["", "", "", "", "", ""]);
  const [err, setErr] = useState(""); const [wait, setWait] = useState(30); const [ok, setOk] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  useEffect(() => { if (!ok) return; const t = setTimeout(() => router.push("/dashboard"), 1400); return () => clearTimeout(t); }, [ok, router]);
  const set = (i: number, v: string) => { const x = v.replace(/\D/g, "").slice(-1); setD((a) => a.map((y, k) => (k === i ? x : y))); setErr(""); if (x && i < 5) refs.current[i + 1]?.focus(); };
  const paste = (e: React.ClipboardEvent) => { const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); if (!t) return; e.preventDefault(); setD(Array.from({ length: 6 }, (_, k) => t[k] ?? "")); refs.current[Math.min(t.length, 5)]?.focus(); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!d.every(Boolean)) return setErr("Enter the complete 6-digit code."); setOk(true); }; // TODO: verify OTP via API
  if (ok) return <AuthCard icon="success" tone="green" title="Verified" lead="Identity confirmed. Opening the Control Room Dashboard…"><div className="loadbar"><i /></div></AuthCard>;
  return (
    <AuthCard icon="security" title="Two-step verification" lead={<>Enter the 6-digit code sent to your registered mobile <b>+91 ••••• ••245</b>.</>}>
      <form className="col" style={{ gap: 14 }} onSubmit={submit} noValidate>
        <div className="otp" onPaste={paste}>{d.map((v, i) => <input key={i} ref={(el) => { refs.current[i] = el; }} className="input" inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1} value={v} autoFocus={i === 0} aria-label={`Digit ${i + 1}`} aria-invalid={!!err} onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => e.key === "Backspace" && !v && i > 0 && refs.current[i - 1]?.focus()} />)}</div>
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="danger" block type="submit">Verify &amp; continue</Btn>
        <p className="flow-note">{wait > 0 ? <>Resend code in <b>0:{String(wait).padStart(2, "0")}</b></> : <>Didn’t receive it? <button type="button" className="textbtn" onClick={() => { setWait(30); setD(["", "", "", "", "", ""]); refs.current[0]?.focus(); }}>Resend code</button></>}</p>
        <BackToLogin />
      </form>
    </AuthCard>
  );
}
