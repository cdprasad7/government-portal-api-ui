"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./ui";
import { LanguageSelect } from "./i18n";
import { useGovPopup } from "./gov-popups";
import { GOV_NAV, alertItems, SCREENS } from "@/lib/gov";
import { BRAND } from "@/lib/brand";
import { isGovRole, sessionFetch } from "@/lib/session";

export function GovShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { show } = useGovPopup();
const [profile, setProfile] = useState<{
  username: string;
  role: string;
  district_id: string | null;
} | null>(null);

useEffect(() => {
  let active = true;

  async function loadProfile() {
    try {
      const response = await sessionFetch("/api/bridge/me", {
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!active) return;

      if (response.status === 401 || response.status === 403) {
        window.location.replace("/login");
        return;
      }

      if (!response.ok) return;

      const user = await response.json();

      if (!active) return;

      if (!isGovRole(user.role)) {
        window.location.replace("/login");
        return;
      }

      setProfile(user);
    } catch {
      if (active) setProfile(null);
    }
  }

  void loadProfile();

  const timer = window.setInterval(loadProfile, 15000);

  return () => {
    active = false;
    window.clearInterval(timer);
  };
}, []);

const profileName = profile?.username ?? "Loading...";

const profileRole = profile
  ? profile.role
      .split("_")
      .map((word) =>
        word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ")
  : "Verifying account";

const profileInitials = profile
  ? profile.username
      .split(/[_\s]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("")
  : "--";
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [openG, setOpenG] = useState<string | null>(null);
  const [flyout, setFlyout] = useState<{ label: string; top: number } | null>(null);
  const [prof, setProf] = useState(false);
  const [bell, setBell] = useState(false);
const [notifications, setNotifications] = useState<{
  id: string;
  status: string | null;
  data: {
    title?: string;
    message?: string;
    body?: string;
    read_at?: string;
    trip_id?: string;
  };
  created_at: string;
}[]>([]);

const [notificationError, setNotificationError] =
  useState("");

useEffect(() => {
  let active = true;

  async function loadNotifications() {
    try {
      const response = await sessionFetch(
  "/api/bridge/notifications",
        {
          credentials: "same-origin",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Notifications unavailable");
      }

      const result = await response.json();

      if (active) {
        setNotifications(result);
        setNotificationError("");
      }
    } catch {
      if (active) {
        setNotificationError(
          "Unable to load notifications."
        );
      }
    }
  }

  void loadNotifications();

  const timer = window.setInterval(
    loadNotifications,
    15000
  );

  return () => {
    active = false;
    window.clearInterval(timer);
  };
}, []);
  const pr = useRef<HTMLDivElement>(null);
  const flyoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOn = (h?: string) => !!h && (path === h || path.startsWith(h + "/"));
  const related = (h: string) => (h === "/incidents" && path === "/incident-details") || (h === "/hospitals" && ["/hospital-details", "/hospital-registration"].includes(path)) || (h === "/ambulances" && path === "/ambulance-registration") || (h === "/driver-overview" && path === "/driver-details") || (h === "/fleet-map" && path === "/ambulance-tracking") || (h === "/reports" && path === "/report-preview");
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
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setFlyout(null); };
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("keydown", close); cancelFlyoutClose(); };
  }, []);
  const cur = SCREENS.find((s) => s.slug === path.replace(/^\//, ""));
  const grp = GOV_NAV.find((n) => n.children?.some((c) => on(c.href)));

  return (
    <div className={`gshell${collapsed ? " collapsed" : ""}`}>
      <a href="#content" className="sr" style={{ position: "absolute" }}>Skip to content</a>
      <div className={`g-scrim${menu ? " open" : ""}`} onClick={() => setMenu(false)} aria-hidden />
      <aside className={`g-side${menu ? " open" : ""}`}>
        <div className="g-gov">
          <Link href="/dashboard" aria-label="AAMBU Government Portal"><img src={BRAND.logo} alt="" width={40} height={40} /><span className="g-gov-copy"><b>{BRAND.name}</b><small>Government Portal</small></span></Link>
        </div>
        <nav className="g-nav" aria-label="Main">
          {GOV_NAV.map((n) => {
            if (!n.children) return (
              <Link key={n.label} href={n.href!} title={n.label} className={`gn${on(n.href) ? " active" : ""}`} aria-current={on(n.href) ? "page" : undefined}><span className="gn-icon"><Icon name={n.icon} size={17} /></span><span>{n.label}</span></Link>
            );
            const open = openG === n.label; const act = grp?.label === n.label;
            return (
              <div key={n.label} className={`gn-grp${open ? " open" : ""}`}>
                <button className={`gn${act ? " active-grp" : ""}`} title={n.label} aria-expanded={collapsed ? flyout?.label === n.label : open} onMouseEnter={(e) => showFlyout(n.label, e.currentTarget)} onMouseLeave={closeFlyoutSoon} onFocus={(e) => showFlyout(n.label, e.currentTarget)} onClick={(e) => { if (collapsed && window.matchMedia("(min-width:1101px)").matches) { showFlyout(n.label, e.currentTarget); return; } setOpenG(open ? null : n.label); }}>
                  <span className="gn-icon"><Icon name={n.icon} size={17} /></span><span>{n.label}</span>
                  <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
                </button>
                {open && <div className="gn-sub">{n.children.map((c) => <Link key={c.href} href={c.href} className={on(c.href) ? "on" : ""} aria-current={on(c.href) ? "page" : undefined}>{c.label}</Link>)}</div>}
              </div>
            );
          })}
        </nav>
        <button className="gn g-logout" title="Logout" onClick={() => show("logout")}><span className="gn-icon"><Icon name="logout" size={17} /></span><span>Logout</span></button>
      </aside>
      {flyout && collapsed && typeof document !== "undefined" && createPortal(
        <nav className="g-flyout" aria-label={`${flyout.label} pages`} style={{ top: flyout.top }} onMouseEnter={cancelFlyoutClose} onMouseLeave={closeFlyoutSoon}>
          <strong>{flyout.label}</strong>
          {GOV_NAV.find((n) => n.label === flyout.label)?.children?.map((c) => <Link key={c.href} href={c.href} className={on(c.href) ? "on" : ""} aria-current={on(c.href) ? "page" : undefined} onClick={() => setFlyout(null)}>{c.label}</Link>)}
        </nav>, document.body)}

      <div className="g-main">
        <header className="g-banner" ref={pr}>
          <button className="g-burger" aria-label="Toggle sidebar" aria-expanded={menu || !collapsed} onClick={toggleMenu}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h10M4 17h16" /></svg></button>
          <div className="g-header-search" role="search"><span className="lead"><Icon name="search" size={16} /></span><input type="search" aria-label="Search government portal" placeholder="Search incidents, ambulances, hospitals..." /></div>
          <div className="g-banner-spacer" />
          <div className="g-tools">
            <span className="g-portal-pill"><Icon name="hospital" size={16} />{BRAND.bannerTitle}</span>
            <LanguageSelect />
            <div className="g-pop">
              <button className="g-bell" aria-label="Notifications" aria-expanded={bell} onClick={() => { setBell(!bell); setProf(false); }}><Icon name="notifications" size={19} />{!notificationError && notifications.some(n=>n.status!=="read" && !n.data.read_at) && (
  <span className="g-bell-badge">{notifications.filter(n=>n.status!=="read" && !n.data.read_at).length}</span>
)}</button>

{bell && (
  <div className="g-menu g-notif" role="menu">
    <h3>
      Notifications <b>({notifications.filter(n=>n.status!=="read" && !n.data.read_at).length} unread)</b>
    </h3>

    {notificationError ? (
      <p className="small muted">
        {notificationError}
      </p>
    ) : notifications.length === 0 ? (
      <p className="small muted">
        No notifications available.
      </p>
    ) : (
      notifications.slice(0, 4).map((item) => (
        <div key={item.id} className="ga blue">
          <Icon name="notifications" size={16} />

          <span>
            {item.data.title ||
              item.data.body || item.data.message ||
              "Notification"}
          </span>

          <time>
            {new Date(
              item.created_at
            ).toLocaleString("en-IN")}
          </time>
        </div>
      ))
    )}

    <Link href="/alerts" className="link">
      View All →
    </Link>
  </div>
)}

            </div>
            <div className="g-pop">
              <button className={`g-prof${prof ? " open" : ""}`} aria-label={`${profileName} account menu`} aria-haspopup="menu" aria-expanded={prof} onClick={() => { setProf(!prof); setBell(false); }}>
                <span className="g-prof-avatar" aria-hidden="true">{profileInitials}</span><span className="g-prof-copy"><b>{profileName}</b><small>{profileRole}</small></span>
                <svg className="g-prof-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
              </button>
              {prof && <div className="g-menu g-profile-menu" role="menu" aria-label="Account">
                <div className="g-profile-head"><span className="g-profile-avatar" aria-hidden="true">{profileInitials}</span><span><b>{profileName}</b><small>{profileRole}</small></span></div>
                <div className="g-profile-links">
                  <Link href="/profile-settings" role="menuitem" onClick={() => setProf(false)}><Icon name="settings" size={17} /><span>Profile &amp; Settings</span></Link>
                  <Link href="/audit-logs" role="menuitem" onClick={() => setProf(false)}><Icon name="records" size={17} /><span>Audit Logs</span></Link>
                </div>
                <button className="g-profile-logout" role="menuitem" onClick={() => { setProf(false); show("logout"); }}><Icon name="logout" size={17} /><span>Logout</span></button>
              </div>}
            </div>
          </div>
        </header>
        <div className="g-util">
          <nav className="g-crumbs" aria-label="Breadcrumb">
            <Link href="/dashboard" aria-label="Dashboard"><Icon name="dashboard" size={15} /></Link>
            {path === "/dashboard" && <><i aria-hidden="true">›</i><b>Dashboard</b></>}
            {grp && <><i aria-hidden="true">›</i><span>{grp.label}</span></>}
            {cur && <><i aria-hidden="true">›</i><b>{cur.title}</b></>}
          </nav>
        </div>
        <main id="content" className="g-content" tabIndex={-1}>{children}</main>
        <footer className="g-foot"><span>Emergency helpline <b>108</b> · {BRAND.org}</span><span>© 2026 {BRAND.org}. All rights reserved.</span></footer>
      </div>
    </div>
  );
}
