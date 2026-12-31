"use client";
import { useLang } from "@/components/i18n";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Btn, Callout, Check, Icon, Input } from "@/components/ui";

const SAVED_USER = "aambu-gov-username";

export default function LoginPage() {
  const { tr } = useLang();
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  /* Only the username is remembered, never the password. */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVED_USER);
      const input = form.current?.elements.namedItem("username");
      if (saved && input instanceof HTMLInputElement) { if (!input.value) input.value = saved; setRemember(true); }
    } catch {}
  }, []);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const username = String(f.get("username")).trim(); const password = String(f.get("password"));
    if (!username || !password) { setErr("Enter your username and password."); return; }
    setBusy(true); setErr("");
    try { if (remember) localStorage.setItem(SAVED_USER, username); else localStorage.removeItem(SAVED_USER); } catch {}
    try {
      const r = await fetch("/api/session/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username, password }) });
      const result = await r.clone().json().catch(()=>null);
      if (r.ok && result?.mfa_required && typeof result.challenge_id === "string"){
        sessionStorage.setItem("aambu-gov-login-challenge",result.challenge_id);
        window.location.assign("/login-verification");
        return;
      }
      if (r.ok) { window.location.assign("/dashboard"); return; }
      setErr((await r.json().catch(() => null))?.error ?? "Sign in failed. Please try again.");
    } catch { setErr("Could not reach the portal. Check your connection and try again."); }
    setBusy(false);
  };
  return (
    <form ref={form} className="auth-card" onSubmit={submit} noValidate>
      <h1>{tr("Government Staff Login")}</h1>
      <p className="lead">{tr("Sign in to your AAMBU government workspace")}</p>
      <div className="col" style={{ gap: 18 }}>
        {err && <Callout tone="red" icon="warning">{err}</Callout>}
        <Input label="Username" name="username" type="text" icon="patient" placeholder={tr("Enter your username")} autoComplete="username" autoCapitalize="none" spellCheck={false} />
        <Input label="Password" name="password" type={show ? "text" : "password"} icon="password" placeholder={tr("Enter your password")} autoComplete="current-password"
          trail={<button type="button" className="iconbtn" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}><Icon name="eye" size={18} /></button>} />
        <div className="row between"><Check checked={remember} onChange={(e) => setRemember(e.target.checked)}>{tr("Remember my username")}</Check><Link href="/forgot-password" className="link">{tr("Forgot password?")}</Link></div>
        <Btn variant="danger" block type="submit" disabled={busy}>{tr(busy ? "Signing in…" : "Login to Portal")}</Btn>
      </div>
      <div className="auth-new"><span>Need an account? Contact your department administrator.</span></div>
    </form>
  );
}
