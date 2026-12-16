
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Btn, Check, Icon, Input } from "@/components/ui";
import { isGovRole } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();

  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setErr("");

    if (loading) return;

    const f = new FormData(e.currentTarget);

    const username = String(
      f.get("username") || ""
    ).trim();

    const password = String(
      f.get("password") || ""
    );

    if (!username || password.length < 6) {
      setErr(
        "Enter your username and a password of at least 6 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/session/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setErr(result.error || "Login failed.");
        return;
      }

      if (result.mfa_required === true && typeof result.challenge_id === "string") {
        sessionStorage.setItem("aambu-gov-login-challenge", result.challenge_id);
        router.push("/login-verification");
        return;
      }

      if (!result.authenticated) {
        setErr(result.error || "Login failed.");
        return;
      }

      const profileResponse = await fetch(
        "/api/bridge/me",
        {
          credentials: "same-origin",
          cache: "no-store",
        }
      );

      if (!profileResponse.ok) {
        await fetch("/api/session/logout", {
          method: "POST",
        });
        setErr("Unable to verify your account.");
        return;
      }

      const profile = await profileResponse.json();

      if (!isGovRole(profile.role)) {
        await fetch("/api/session/logout", {
          method: "POST",
        });

        setErr(
          "This account is not authorized for the Government Portal."
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();

    } catch {
      setErr(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="auth-card gov-ref-login"
      method="post"
      action="/api/session/login"
      onSubmit={submit}
      noValidate
    >
      <h1>Government Staff Login</h1>

      <p className="lead">
        Sign in to your AAMBU government workspace
      </p>

      <div className="col" style={{ gap: 16 }}>
        <Input
          label="Username"
          name="username"
          type="text"
          icon="patient"
          placeholder="Username"
          autoComplete="username"
        />

        <Input
          label="Password"
          name="password"
          type={show ? "text" : "password"}
          icon="password"
          placeholder="Password"
          autoComplete="current-password"
          trail={
            <button
              type="button"
              className="iconbtn"
              aria-label={
                show ? "Hide password" : "Show password"
              }
              onClick={() => setShow(!show)}
            >
              <Icon name="eye" size={18} />
            </button>
          }
        />

        {err && (
          <p
            role="alert"
            style={{
              color: "var(--emergency)",
              fontSize: 13,
            }}
          >
            {err}
          </p>
        )}

        <div className="row between">
          <Check name="remember">
            Remember me
          </Check>

          <Link
            href="/forgot-password"
            className="link"
          >
            Forgot password?
          </Link>
        </div>

        <Btn
          variant="danger"
          block
          icon="logout"
          type="submit"
        >
          {loading
            ? "Signing in..."
            : "Login to Portal"}
        </Btn>
      </div>
    </form>
  );
}
