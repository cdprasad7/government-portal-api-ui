"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./ui";

export type AuthStep = 1 | 2 | 3;

/** Shared card for forgot-password, verification and reset screens. */
export function AuthCard({ icon, tone = "teal", title, lead, step, children }: { icon: string; tone?: "teal" | "red" | "green" | "blue"; title: string; lead: ReactNode; step?: AuthStep; children: ReactNode }) {
  return (
    <div className="auth-card flow-card">
      {step && (
        <ol className="flow-steps" aria-label="Progress">
          {["Verify account", "Check email", "New password"].map((l, i) => (
            <li key={l} className={i + 1 < step ? "done" : i + 1 === step ? "on" : ""} aria-current={i + 1 === step ? "step" : undefined}><i>{i + 1 < step ? "✓" : i + 1}</i><span>{l}</span></li>
          ))}
        </ol>
      )}
      <div className={`flow-ico t-${tone}`} aria-hidden><Icon name={icon} size={26} /></div>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      {children}
    </div>
  );
}

export function BackToLogin() {
  return <Link href="/login" className="back-link"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>Back to login</Link>;
}

/** Password strength 0-4 plus rule checks */
export function passwordRules(p: string) {
  const rules: [string, boolean][] = [["At least 12 characters", p.length >= 12], ["One uppercase letter", /[A-Z]/.test(p)], ["One number", /\d/.test(p)], ["One special character", /[^A-Za-z0-9]/.test(p)]];
  return { rules, score: rules.filter((r) => r[1]).length };
}
