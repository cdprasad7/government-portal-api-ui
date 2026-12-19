"use client";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, Logo } from "./ui";
import { LanguageSelect, useLang } from "./i18n";

const AUTH_POINTS = [
  ["gps", "Live operations", "Follow incidents and dispatch as they happen."],
  ["ambulance", "Fleet visibility", "Know which ambulances are ready to go."],
  ["hospital", "Hospital readiness", "Monitor bed and ICU capacity by district."],
];

export function GovAuthShell({ children }: { children: ReactNode }) {
  const { tr } = useLang();
  return (
    <div className="auth gov-auth">
      <aside className="auth-side" aria-label="About AAMBU">
        <Image className="auth-photo" src="/art/india-unity-portal.png" alt="" fill priority sizes="(max-width:1000px) 100vw, 1100px" />
        <Logo href="/" />
        <div className="auth-pitch">
          <h2><span>Ready to respond.</span> <span>Connected across the state.</span> <em>Every minute matters.</em></h2>
          <ul>{AUTH_POINTS.map(([icon, title, text]) => <li key={title}><span><Icon name={icon} size={20} /></span><div><b>{title}</b>{text}</div></li>)}</ul>
        </div>
      </aside>
      <div className="auth-main">
        <div className="auth-top"><Link href="/">← Main page</Link><LanguageSelect /></div>
        <main className="auth-body">{children}</main>
        <footer className="auth-foot">
          <span>&copy; 2026 AAMBU Government Portal</span>
          <span>{tr("Emergency helpline")} <a className="hl" href="tel:108">108</a></span>
          <a href="mailto:info@aambu.in">info@aambu.in</a>
        </footer>
      </div>
    </div>
  );
}
