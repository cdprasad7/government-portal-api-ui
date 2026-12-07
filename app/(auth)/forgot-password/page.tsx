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
  const mask = id.includes("@") ? id.replace(/^(.{2}).*(@.*)$/, "$1•••••$2") : "your registered email";
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (id.trim().length < 3) { setErr("Enter your username or registered email."); return; }
    setErr(""); setSent(true); setWait(30); // TODO: call real reset API
  };
  if (sent) return (
    <AuthCard icon="email" tone="green" step={2} title="Check your email" lead={<>We sent a password reset link to <b>{mask}</b>. The link is valid for 15 minutes.</>}>
      <div className="col" style={{ gap: 12 }}>
        <Btn variant="danger" block href="/reset-password">Open reset link (demo)</Btn>
        <Btn variant="outline" block disabled={wait > 0} onClick={() => setWait(30)}>{wait > 0 ? `Resend email in 0:${String(wait).padStart(2, "0")}` : "Resend email"}</Btn>
        <p className="flow-note">Didn’t get it? Check your spam folder or <button type="button" className="textbtn" onClick={() => setSent(false)}>use a different username / email</button>.</p>
        <BackToLogin />
      </div>
    </AuthCard>
  );
  return (
    <AuthCard icon="password" step={1} title="Forgot your password?" lead="Enter your username or registered email and we’ll send you a link to reset it.">
      <form className="col" style={{ gap: 14 }} onSubmit={send} noValidate>
        <Input label="Username or email" icon="patient" placeholder="e.g. control.room@aambu.in" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoFocus aria-invalid={!!err} />
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="danger" block type="submit">Send reset link</Btn>
        <BackToLogin />
        <p className="flow-note">Need help? Contact your supervisor or <Link href="mailto:info@aambu.in" className="link">info@aambu.in</Link></p>
      </form>
    </AuthCard>
  );
}
