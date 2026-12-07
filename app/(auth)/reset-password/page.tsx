"use client";
import { useState } from "react";
import { Btn, Icon, Input } from "@/components/ui";
import { AuthCard, BackToLogin, passwordRules } from "@/components/auth-card";

export default function ResetPage() {
  const [p1, setP1] = useState(""); const [p2, setP2] = useState("");
  const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [done, setDone] = useState(false);
  const { rules, score } = passwordRules(p1);
  const eye = <button type="button" className="iconbtn" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Icon name="eye" size={18} /></button>;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (score < 4) return setErr("Your password doesn’t meet all the requirements.");
    if (p1 !== p2) return setErr("Passwords do not match.");
    setErr(""); setDone(true); // TODO: call real reset API
  };
  if (done) return (
    <AuthCard icon="success" tone="green" title="Password updated" lead="Your password has been changed successfully. Log in with your new password.">
      <Btn variant="danger" block href="/login">Back to login</Btn>
    </AuthCard>
  );
  return (
    <AuthCard icon="security" step={3} title="Set a new password" lead="Choose a strong password you haven’t used before.">
      <form className="col" style={{ gap: 14 }} onSubmit={submit} noValidate>
        <Input label="New password" icon="password" type={show ? "text" : "password"} placeholder="Enter new password" value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" trail={eye} autoFocus />
        <div className="meter" aria-hidden><i className={score >= 1 ? `s${score}` : ""} /><i className={score >= 2 ? `s${score}` : ""} /><i className={score >= 3 ? `s${score}` : ""} /><i className={score >= 4 ? `s${score}` : ""} /></div>
        <ul className="rules">{rules.map(([t, ok]) => <li key={t} className={ok ? "ok" : ""}><span>{ok ? "✓" : ""}</span>{t}</li>)}</ul>
        <Input label="Confirm password" icon="password" type={show ? "text" : "password"} placeholder="Re-enter new password" value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" />
        {err && <p role="alert" className="form-err">{err}</p>}
        <Btn variant="danger" block type="submit">Reset password</Btn>
        <BackToLogin />
      </form>
    </AuthCard>
  );
}
