"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon, Logo } from "./ui";
import { LanguageSelect, useLang } from "./i18n";
import { useTheme } from "./theme";
import { useDialog } from "./gov-popups";
import { useSession } from "./gov-session";
import { AttentionList } from "./attention-list";
import { ADMIN_ONLY, GOV_NAV, PAGES } from "@/lib/gov";
import { cookie, label } from "@/lib/gov-data";
import { BRAND } from "@/lib/brand";

export function GovShell({ children }: { children: ReactNode }) {
  const { tr } = useLang();
  const path = usePathname();
  const router = useRouter();
  const dialog = useDialog();
  const { me, isAdmin, alerts } = useSession();
  const name = me ? me.full_name || me.username : "Loading…";
  const role = me ? label(me.role) : "";
  const total = alerts?.length ?? 0;
  const pages = (n: (typeof GOV_NAV)[number]) => n.children?.filter((c) => isAdmin || !ADMIN_ONLY.includes(c.href));
  const logout = () => dialog({
    icon: "logout", tone: "red", title: "Log out?", text: "You will need your username and password to sign in again.", cancel: "Cancel", confirm: "Log out",
    run: async () => {
      const r = await fetch("/api/session/logout", { method: "POST", headers: { "x-csrf-token": cookie("aambu-gov-csrf") } });
      if (!r.ok) throw new Error("Could not log out. Please try again.");
      window.location.assign("/login");
    },
  });
  const { theme, setTheme } = useTheme();
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [openG, setOpenG] = useState<string | null>(null);
  const [flyout, setFlyout] = useState<{ label: string; top: number } | null>(null);
  const [prof, setProf] = useState(false);
  const [bell, setBell] = useState(false);
  const pr = useRef<HTMLElement>(null);
  const flyoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOn = (h?: string) => !!h && (path === h || path.startsWith(h + "/"));
  const related = (h: string) => (h === "/incidents" && path === "/incident-details") || (h === "/hospitals" && path === "/hospital-details") || (h === "/hospital-approvals" && path === "/hospital-registration") || (h === "/ambulances" && path === "/ambulance-tracking") || (h === "/ambulance-approvals" && path === "/ambulance-registration") || (h === "/driver-approvals" && path === "/driver-registration") || (h === "/driver-overview" && path === "/driver-details") || (h === "/reports" && path === "/report-preview");
  const on = (h?: string) => isOn(h) || (!!h && related(h));
  const cancelFlyoutClose = () => { if (flyoutTimer.current) clearTimeout(flyoutTimer.current); };
  const closeFlyoutSoon = () => { cancelFlyoutClose(); flyoutTimer.current = setTimeout(() => setFlyout(null), 140); };
  const showFlyout = (label: string, button: HTMLButtonElement) => {
    if (!collapsed || !window.matchMedia("(min-width:1101px)").matches) return;
    cancelFlyoutClose();
    const count = GOV_NAV.find((n) => n.label === label)?.children?.length ?? 0;
    const height = 50 + count * 38;
    setFlyout({ label, top: Math.max(12, Math.min(button.getBoundingClientRect().top, window.innerHeight - height - 12)) });
  };
  useEffect(() => { try { setCollapsed(localStorage.getItem("aambu-gov-sidebar") === "1"); } catch {} }, []);
  const toggleMenu = () => {
    if (window.matchMedia("(max-width:1100px)").matches) { setMenu((m) => !m); return; }
    setFlyout(null);
    setCollapsed((current) => {
      try { localStorage.setItem("aambu-gov-sidebar", current ? "0" : "1"); } catch {}
      return !current;
    });
  };
  useEffect(() => {
    setMenu(false); setProf(false); setBell(false); setFlyout(null);
    const g = GOV_NAV.find((n) => n.children?.some((c) => on(c.href)));
    if (g) setOpenG(g.label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  useEffect(() => {
    const d = (e: MouseEvent) => { if (pr.current && !pr.current.contains(e.target as Node)) { setProf(false); setBell(false); } };
    document.addEventListener("mousedown", d); return () => document.removeEventListener("mousedown", d);
  }, []);
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") { setFlyout(null); setProf(false); setBell(false); } };
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("keydown", close); cancelFlyoutClose(); };
  }, []);
  const cur = PAGES[path.slice(1)]?.[0];
  const grp = GOV_NAV.find((n) => n.children?.some((c) => on(c.href)));

  const initials = name.replace(/[^A-Za-z ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className={`shell${collapsed ? " collapsed" : ""}`}>
      <a href="#content" className="sr" style={{ position: "absolute" }}>Skip to content</a>
      <div className={`scrim${menu ? " open" : ""}`} onClick={() => setMenu(false)} aria-hidden />
      <aside className={`sidebar${menu ? " open" : ""}`}>
        <div className="sb-brand"><Logo /></div>
        <nav className="sb-scroll" aria-label="Main">
          {GOV_NAV.map((n) => {
            const color = { ["--nc" as string]: n.color };
            if (!n.children) return (
              <Link key={n.label} href={n.href!} title={tr(n.label)} style={color} className={`nav${on(n.href) ? " active" : ""}`} aria-current={on(n.href) ? "page" : undefined}><span className="ni"><Icon name={n.icon} size={17} /></span><span className="nl">{tr(n.label)}</span></Link>
            );
            const open = openG === n.label;
            return (
              <div key={n.label}>
                <button type="button" className={`nav${grp?.label === n.label ? " in-group" : ""}`} style={color} title={tr(n.label)} aria-expanded={collapsed ? flyout?.label === n.label : open} onMouseEnter={(e) => showFlyout(n.label, e.currentTarget)} onMouseLeave={closeFlyoutSoon} onFocus={(e) => showFlyout(n.label, e.currentTarget)} onClick={(e) => { if (collapsed && window.matchMedia("(min-width:1101px)").matches) { showFlyout(n.label, e.currentTarget); return; } setOpenG(open ? null : n.label); }}>
                  <span className="ni"><Icon name={n.icon} size={17} /></span><span className="nl">{tr(n.label)}</span>
                  <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
                </button>
                {open && <div className="nav-sub">{pages(n)!.map((c) => <Link key={c.href} href={c.href} className={on(c.href) ? "on" : ""} aria-current={on(c.href) ? "page" : undefined}>{tr(c.label)}</Link>)}</div>}
              </div>
            );
          })}
        </nav>
        <div className="sb-foot">
          <button type="button" className="nav logout" title="Logout" onClick={logout}><span className="ni"><Icon name="logout" size={17} /></span><span className="nl">{tr("Logout")}</span></button>
          <div className="sb-hosp" title={name}><span className="av">{initials}</span><div><b>{name}</b><span>{role}</span></div></div>
        </div>
      </aside>
      {flyout && collapsed && typeof document !== "undefined" && createPortal(
        <nav className="g-flyout" aria-label={`${flyout.label} pages`} style={{ top: flyout.top }} onMouseEnter={cancelFlyoutClose} onMouseLeave={closeFlyoutSoon}>
          <strong>{tr(flyout.label)}</strong>
          {pages(GOV_NAV.find((n) => n.label === flyout.label)!)?.map((c) => <Link key={c.href} href={c.href} className={on(c.href) ? "on" : ""} aria-current={on(c.href) ? "page" : undefined} onClick={() => setFlyout(null)}>{tr(c.label)}</Link>)}
        </nav>, document.body)}

      <header className="header" ref={pr}>
        <button type="button" className="hbtn" aria-label="Toggle menu" aria-expanded={menu || !collapsed} onClick={toggleMenu}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h10M4 17h16" /></svg></button>
        <form className="hsearch" role="search" onSubmit={(e) => { e.preventDefault(); const term = String(new FormData(e.currentTarget).get("q")).trim(); if (term) router.push(`/search?q=${encodeURIComponent(term)}`); }}><span className="lead"><Icon name="search" size={16} /></span><input type="search" name="q" aria-label="Search government portal" placeholder={tr("Search incidents, ambulances, hospitals…")} /></form>
        <div className="spacer" />
        <div className="pill hosp"><Icon name="security" size={16} /><span>{BRAND.bannerTitle}</span></div>
        <div className="dd">
          <button type="button" className={`hbtn${bell ? " on" : ""}`} aria-label={`Needs attention: ${total}`} aria-expanded={bell} onClick={() => { setBell(!bell); setProf(false); }}><Icon name="notifications" size={18} />{total > 0 && <i className="dot" style={{ fontStyle: "normal" }}>{total > 99 ? "99+" : total}</i>}</button>
          {bell && <div className="dd-panel">
            <div className="dd-head"><b>Needs Attention</b>{total > 0 && <span className="badge b-red">{total}</span>}</div>
            <div className="g-bell" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setBell(false); }}>{alerts ? <AttentionList items={alerts.slice(0, 4)} /> : <p className="muted">Loading…</p>}</div>
            <Link href="/alerts" className="dd-more" onClick={() => setBell(false)}>View all alerts →</Link>
          </div>}
        </div>
        <span className="hdiv" />
        <LanguageSelect />
        <div className="dd">
          <button type="button" className={`usr${prof ? " on" : ""}`} aria-label={`${name} account menu`} aria-expanded={prof} onClick={() => { setProf(!prof); setBell(false); }}>
            <span className="av">{initials}</span><div><b>{name}</b><span>{role}</span></div>
            <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
          </button>
          {prof && <div className="dd-panel" style={{ width: 270 }}>
            <div className="dd-user"><span className="av">{initials}</span><div><b>{name}</b><span>{role}</span></div></div>
            <ul>
              <li><Link href="/profile-settings" className="dd-link" onClick={() => setProf(false)}><Icon name="settings" size={16} />Profile &amp; Settings</Link></li>
              {isAdmin && <li><Link href="/audit-logs" className="dd-link" onClick={() => setProf(false)}><Icon name="records" size={16} />Audit Logs</Link></li>}
            </ul>
            <label className="g-theme">Appearance<select className="select" value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
            <div className="dd-sep" />
            <button type="button" className="dd-link danger" onClick={() => { setProf(false); logout(); }}><Icon name="logout" size={16} />{tr("Logout")}</button>
          </div>}
        </div>
      </header>

      <div className="stage"><main id="content" className="main" tabIndex={-1}>
        <nav className="portal-crumbs" aria-label="Breadcrumb">
          <Link href="/dashboard" aria-label="Dashboard"><Icon name="dashboard" size={15} /></Link>
          {grp && <><span aria-hidden="true">›</span><span>{tr(grp.label)}</span></>}
          <span aria-hidden="true">›</span><span aria-current="page">{cur ? tr(cur) : path.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ")}</span>
        </nav>
        {children}
      </main></div>
      <footer className="footer"><div className="fbar"><span>Emergency helpline <a href="tel:108" style={{ color: "var(--emergency)", fontWeight: 800 }}>108</a></span><span>&copy; {new Date().getFullYear()} AAMBU Government Portal</span></div></footer>
    </div>
  );
}
