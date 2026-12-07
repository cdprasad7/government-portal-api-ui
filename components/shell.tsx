"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon, Logo } from "./ui";
import { Logo108 } from "./logo108";
import { useModal } from "./modal-context";
import { CallsMenu, NotificationsMenu, ProfileMenu } from "./header-menus";
import { LanguageSelect, useLang } from "./i18n";
import { HOSPITAL, NAV_GROUPS, NAV_BOTTOM, USER, type NavItem } from "@/lib/data";

function FooterBar({ variant, tagline }: { variant: "auth" | "portal"; tagline?: string }) {
  const { tr } = useLang();
  return (
    <footer className={`footer footer-${variant}`}>
      {variant === "auth" ? (
        <div className="fbar">
          <div className="fb-brand">
            <img className="mark" src="/logo.png" alt="" width={34} height={34} />
            <span><b>AAMBU</b><small>{tagline}</small></span>
          </div>
          <div className="fb-mid">
            <span className="ok">{tr("All systems operational")}</span>
            <span className="fb-sep" aria-hidden />
            <span>{tr("Emergency helpline")} <b className="hl">108</b></span>
          </div>
          <div className="fb-end">
            <span className="fb-c">© 2026 Aambu</span>
            <a className="fb-mail" href="mailto:info@aambu.in"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>info@aambu.in</a>
            <LanguageSelect variant="footer" />
          </div>
        </div>
      ) : (
        <div className="fbar">
          <span>{tr("Emergency helpline")} <b className="hl">108</b> · {tr("Control Room Operations")}</span>
          <span>© 2026 AAMBU 108</span>
        </div>
      )}
    </footer>
  );
}

export function PortalShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { tr } = useLang();
  const { open } = useModal();
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { try { setCollapsed(localStorage.getItem("aambu-sb") === "1"); } catch {} }, []);
  const toggleMenu = () => {
    if (window.matchMedia("(max-width:1100px)").matches) { setMenu((m) => !m); return; }
    setCollapsed((c) => { try { localStorage.setItem("aambu-sb", c ? "0" : "1"); } catch {} return !c; });
  };
  const active = (m: string[]) => m.some((p) => path === p || path.startsWith(p.endsWith("-") ? p : p + "/") || (p.endsWith("-") && path.startsWith(p)));
  const item = (n: NavItem, color: string) => {
    const on = active(n.match);
    return (
      <Link key={n.href} href={n.href} className={`nav${on ? " active" : ""}`} title={tr(n.label)} aria-current={on ? "page" : undefined} style={{ ["--nc" as string]: color }}>
        <span className="ni"><Icon name={n.icon} size={16} /></span><span className="nl">{tr(n.label)}</span>{n.badge && <span className="badge-n">{n.badge}</span>}
      </Link>
    );
  };
  return (
    <div className={`shell${collapsed ? " collapsed" : ""}`}>
      <a href="#content" className="sr" style={{ position: "absolute" }}>Skip to content</a>
      <div className={`scrim${menu ? " open" : ""}`} onClick={() => setMenu(false)} aria-hidden />
      <aside className={`sidebar${menu ? " open" : ""}`}>
        <div className="sb-brand"><Logo light sub="Control Room Operations" /></div>
        <nav className="sb-scroll" aria-label="Main">
          {NAV_GROUPS.map((g, i) => (
            <div className="nav-group" key={i}>
              {g.title && <div className="nav-label">{tr(g.title)}</div>}
              {g.items.map((n) => item(n, g.color))}
            </div>
          ))}
        </nav>
        <div className="sb-foot">
          {NAV_BOTTOM.map((n) => item(n, "#9EE7DD"))}
          <button className="nav logout" title={tr("Logout")} onClick={() => open("logout")}><span className="ni"><Icon name="logout" size={16} /></span><span className="nl">{tr("Logout")}</span></button>
          <div className="sb-hosp" title={HOSPITAL}><span className="av">108</span><div><b>{HOSPITAL}</b><span>Online · {USER.role}</span></div></div>
        </div>
      </aside>
      <header className="header">
        <button className="hbtn menu-toggle" aria-label="Toggle menu" aria-expanded={menu || !collapsed} onClick={toggleMenu}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h10M4 17h16" /></svg></button>
        <div className="hsearch" role="search"><span className="lead"><Icon name="search" size={16} /></span><input type="search" aria-label={tr("Search")} placeholder={tr("Search cases, calls, ambulances…")} /></div>
        <div className="spacer" />
        <div className="pill hosp" aria-label="Hospital"><Icon name="hospital" size={16} /><span>{HOSPITAL}</span></div>
        <LanguageSelect />
        <CallsMenu />
        <NotificationsMenu />
        <span className="hdiv" />
        <ProfileMenu />
      </header>
      <main id="content" className="main" tabIndex={-1}>{children}</main>
      <FooterBar variant="portal" />
    </div>
  );
}

export function HeroScene() {
  return (
    <div className="scene" aria-hidden>
      <svg viewBox="0 0 560 230" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
        <circle cx="470" cy="40" r="26" fill="#FFF3C4" /><path d="M0 170 Q140 150 280 170 T560 165 V230 H0Z" fill="#CFEBDD" />
        <rect x="150" y="60" width="270" height="110" rx="6" fill="#fff" /><rect x="150" y="60" width="270" height="18" fill="#00545E" />
        <g fill="#BFE6F2">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={166 + i * 42} y="92" width="30" height="34" rx="3" />)}</g>
        <rect x="270" y="130" width="30" height="40" fill="#008080" /><rect x="205" y="62" width="40" height="14" fill="#fff" /><path d="M225 63v12M219 69h12" stroke="#FF1025" strokeWidth="3" /><text x="330" y="74" fontSize="12" fontWeight="800" fill="#fff">HOSPITAL</text>
        <g transform="translate(40,128)"><rect width="110" height="46" rx="8" fill="#fff" stroke="#D5E5EB" /><rect x="70" y="6" width="32" height="20" rx="3" fill="#BFE6F2" /><rect y="30" width="110" height="8" fill="#FF1025" /><path d="M30 8v18M21 17h18" stroke="#FF1025" strokeWidth="5" /><circle cx="28" cy="46" r="8" fill="#092B3A" /><circle cx="88" cy="46" r="8" fill="#092B3A" /><rect x="40" y="-6" width="26" height="6" rx="3" fill="#FF1025" className="pulse" /></g>
        <path d="M0 214h90l8-14 8 28 10-40 10 36 8-10h420" fill="none" stroke="#FF1025" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

export function AuthShell({ children }: { children: ReactNode }) {
  const { tr } = useLang();
  return (
    <div className="a108">
      <div className="a-wave" aria-hidden />
      <header className="a-top">
        <Link href="/login" className="auth-brand" aria-label="AAMBU 108 home"><img src="/logo.png" alt="" width={42} height={42} /><span><Logo108 width={118} /><small>Government Portal</small></span></Link>
        <LanguageSelect />
      </header>
      <section className="a-left" aria-label="About AAMBU 108">
        <span className="a-eyebrow"><i />{tr("System Live")}</span>
        <h1>Government Portal</h1>
        <h2>Emergency Response &amp; Ambulance Monitoring</h2>
        <i className="a-bar" />
        <p>Faster Response<br />Safer Tomorrow</p>
      </section>
      <div className="a-scene" aria-hidden />
      <main className="a-right">{children}</main>
      <footer className="a-foot">
        <div className="af-in">
          <div className="af-brand">
            <img src="/logo.png" alt="" width={28} height={28} />
            <span>© 2026 AAMBU 108. All rights reserved.</span>
          </div>
          <nav className="af-links" aria-label="Footer">
            <a href="mailto:info@aambu.in">Support</a>
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Use</a>
          </nav>
          <div className="af-end">
            <span className="af-help">{tr("Emergency helpline")} <b>108</b></span>
          </div>
        </div>
      </footer>
    </div>
  );
}


