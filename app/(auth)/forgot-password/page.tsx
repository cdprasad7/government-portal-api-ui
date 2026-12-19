"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Btn, Input } from "@/components/ui";
import { AuthCard, BackToLogin } from "@/components/auth-card";

export default function ForgotPasswordPage() {
  const [id, setId] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const [busy, setBusy] = useState(false);
  const request = async () => {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/session/forgot-password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: id.trim() }) });
      if (r.ok) { setSent(true); setWait(60); }
      else setErr(r.status === 503 ? "Password reset by email is not set up on the AAMBU server yet. Ask your department administrator for help." : "The reset email could not be sent. Please try again later.");
    } catch { setErr("Could not reach the portal. Check your connection and try again."); }
    setBusy(false);
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (id.trim().length < 3) { setErr("Enter your username."); return; }
    request();
  };
  if (sent) return (
    <AuthCard icon="email" tone="green" step={2} title="Check your email" lead={<>If <b>{id.trim()}</b> is an active account with an email address as its username, a reset link is on its way. The link works for 20 minutes.</>}>
      <div className="col" style={{ gap: 12 }}>
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="outline" block disabled={busy || wait > 0} onClick={request}>{wait > 0 ? `Send again in ${wait} s` : "Send again"}</Btn>
        <p className="flow-note">Nothing there? Check your spam folder or <button type="button" className="textbtn" onClick={() => { setSent(false); setErr(""); }}>use a different username</button>.</p>
        <BackToLogin />
      </div>
    </AuthCard>
  );
  return (
    <AuthCard icon="password" step={1} title="Forgot your password?" lead="Enter your username and we’ll email you a link to reset it.">
      <form className="col" style={{ gap: 14 }} onSubmit={send} noValidate>
        <Input label="Username or email" icon="patient" placeholder="e.g. control.room@aambu.in" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoFocus aria-invalid={!!err} />
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="danger" block type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Btn>
        <BackToLogin />
        <p className="flow-note">Need help? Contact your supervisor or <Link href="mailto:info@aambu.in" className="link">info@aambu.in</Link></p>
      </form>
    </AuthCard>
  );
}
