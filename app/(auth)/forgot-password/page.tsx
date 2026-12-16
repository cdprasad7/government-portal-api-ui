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
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (id.trim().length < 3) { setErr("Enter your username or registered email."); return; }
    if (loading) return;
    setLoading(true);
    setErr("");
    try {
      const response = await fetch("/api/session/password/forgot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username: id.trim() }),
      });
      const result = await response.json();
      if (!response.ok) {
        setErr(result.error || "Unable to request a reset link.");
        return;
      }
      setSent(true);
      setWait(30);
    } catch {
      setErr("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  if (sent) return (
    <AuthCard icon="email" tone="green" step={2} title="Check your email" lead={<>If an account exists for the username or email you entered, a password reset link has been sent. The link is valid for 20 minutes.</>}>
      <div className="col" style={{ gap: 12 }}>
        <Btn variant="outline" block disabled={wait > 0 || loading} onClick={() => send()}>{loading ? "Sending..." : wait > 0 ? `Resend email in 0:${String(wait).padStart(2, "0")}` : "Resend email"}</Btn>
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
        <Btn variant="danger" block type="submit" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</Btn>
        <BackToLogin />
        <p className="flow-note">Need help? Contact your supervisor or <Link href="mailto:info@aambu.in" className="link">info@aambu.in</Link></p>
      </form>
    </AuthCard>
  );
}
