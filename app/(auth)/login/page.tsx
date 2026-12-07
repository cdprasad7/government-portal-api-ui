"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Btn, Check, Icon, Input } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!String(f.get("username")).trim() || String(f.get("password")).length < 6) { setErr("Enter your username and a password of at least 6 characters."); return; }
    router.push("/login-verification"); // TODO: replace with real authentication
  };
  return (
    <form className="auth-card gov-ref-login" onSubmit={submit} noValidate>
      <h1>Government Staff Login</h1>
      <p className="lead">Sign in to your AAMBU government workspace</p>
      <div className="col" style={{ gap: 16 }}>
        <Input label="Username" name="username" type="text" icon="patient" placeholder="Username" autoComplete="username" />
        <Input label="Password" name="password" type={show ? "text" : "password"} icon="password" placeholder="Password" autoComplete="current-password"
          trail={<button type="button" className="iconbtn" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}><Icon name="eye" size={18} /></button>} />
        {err && <p role="alert" style={{ color: "var(--emergency)", fontSize: 13 }}>{err}</p>}
        <div className="row between"><Check name="remember">Remember me</Check><Link href="/forgot-password" className="link">Forgot password?</Link></div>
        <Btn variant="danger" block icon="logout" type="submit">Login to Portal</Btn>
      </div>
    </form>
  );
}
