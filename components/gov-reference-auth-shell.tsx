"use client";
import Link from "next/link";
import { type ReactNode } from "react";
import { Icon } from "./ui";
import { LanguageSelect } from "./i18n";
import { BRAND } from "@/lib/brand";

const features = [
  ["Real-time Coordination", "Connect control rooms, ambulances and hospitals.", "gps"],
  ["Fleet Visibility", "See ambulance status and dispatch activity.", "ambulance"],
  ["Hospital Readiness", "Monitor capacity across the state.", "hospital"],
  ["Faster Response", "Keep emergency teams informed before arrival.", "emergency"],
] as const;

export function GovReferenceAuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth gov-ref-auth">
      <header className="header">
        <Link href="/login" className="gov-ref-brand" aria-label="AAMBU Government Portal"><img src={BRAND.logo} alt="" width={40} height={40} /><span><b>{BRAND.name}</b><small>Government Portal</small></span></Link>
        <div className="spacer" />
        <span className="pill hosp"><Icon name="security" size={16} /> Government Portal</span>
        <LanguageSelect />
      </header>
      <div className="auth-body">
        <section className="hero" aria-label="About AAMBU 108">
          <span className="eyebrow"><i /> Live 108 emergency network</span>
          <h1>Ready to respond.<br />Connected across the state.<em>Every minute matters.</em></h1>
          <p>AAMBU 108 gives government teams a shared view of emergency incidents, ambulance operations, and hospital readiness.</p>
          <div className="scene gov-operations-scene"><img src="/art/india-unity-banner.png" alt="People across India united beneath the national tricolour" /></div>
        </section>
        <div className="gov-ref-form">{children}</div>
      </div>
      <div className="feat">
        {features.map(([title, description, icon]) => <div key={title}><span className="hic"><Icon name={icon} size={20} /></span><span><b>{title}</b>{description}</span></div>)}
      </div>
      <footer className="footer footer-auth">
        <div className="fbar">
          <div className="fb-brand"><img className="mark" src={BRAND.logo} alt="" width={56} height={56} /><span><b>{BRAND.name}</b><p className="fb-description">Coordinating emergency response across the state.</p></span></div>
          <div className="fb-mid"><span className="fb-label">Support</span><a className="fb-help" href="tel:108"><Icon name="audio_call" size={17} /><span>Emergency helpline <strong>108</strong></span></a><a className="fb-mail" href="mailto:info@aambu.in"><Icon name="email" size={17} /> info@aambu.in</a></div>
          <div className="fb-end"><span className="ok">All systems operational</span><span className="fb-c">© 2026 {BRAND.org}</span></div>
        </div>
      </footer>
    </div>
  );
}
