"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./ui";
import { useModal } from "./modal-context";
import { CALLS, HOSPITAL, NOTIFS, USER } from "@/lib/data";

/* Generic dropdown: closes on outside click, Esc, and when a link inside is chosen */
function Dropdown({ label, trigger, children, width = 360, badge }: { label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; width?: number; badge?: ReactNode }) {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOn(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOn(false); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [on]);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className={`${label.startsWith("Profile") ? "usr" : "hbtn"}${on ? " on" : ""}`} aria-label={label} aria-haspopup="menu" aria-expanded={on} onClick={() => setOn(!on)}>{trigger}{badge}</button>
      {on && <div className="dd-panel" role="menu" style={{ width }}>{children(() => setOn(false))}</div>}
    </div>
  );
}

export function NotificationsMenu() {
  const items = NOTIFS.slice(0, 3);
  const unread = NOTIFS.filter((n) => n.state === "New").length;
  return (
    <Dropdown label="Notifications, 12 unread" trigger={<Icon name="notifications" size={18} />} badge={<i className="dot" style={{ fontStyle: "normal" }}>12</i>}>
      {(close) => (<>
        <div className="dd-head"><b>Notifications</b><span className="badge b-red">{unread} new</span></div>
        <ul>{items.map((n) => (
          <li key={n.t}><Link href="/notifications" className="dd-item" role="menuitem" onClick={close}>
            <span className="dd-ico" style={{ color: n.tone, background: `color-mix(in srgb, ${n.tone} 12%, #fff)` }}><Icon name={n.icon} size={16} /></span>
            <span className="dd-txt"><b>{n.t}</b><span>{n.d}</span><time>{n.time}</time></span>
            {n.state === "New" && <i className="unread" aria-label="Unread" />}
          </Link></li>))}
        </ul>
        <Link href="/notifications" className="dd-more" onClick={close}>Show more notifications →</Link>
      </>)}
    </Dropdown>
  );
}

export function CallsMenu() {
  const items = CALLS.slice(0, 3);
  return (
    <Dropdown label="Calls and meetings" trigger={<Icon name="video_call" size={18} />}>
      {(close) => (<>
        <div className="dd-head"><b>Calls & Meetings</b><Link href="/conference" className="link" onClick={close}>Start instant call</Link></div>
        <ul>{items.map((c) => {
          const missed = c.status === "Missed"; const tone = missed ? "var(--emergency)" : c.type === "Video Call" ? "var(--info)" : "var(--success)";
          return (
            <li key={c.date + c.time}><Link href="/calls" className="dd-item" role="menuitem" onClick={close}>
              <span className="dd-ico" style={{ color: tone, background: `color-mix(in srgb, ${tone} 12%, #fff)` }}><Icon name={c.type === "Video Call" ? "video_call" : "audio_call"} size={16} /></span>
              <span className="dd-txt"><b>{c.who}</b><span>{c.type} · {missed ? "Missed" : c.dur}</span><time>{c.date === "30 Nov 2026" ? "Today" : "Yesterday"}, {c.time}</time></span>
            </Link></li>);
        })}</ul>
        <Link href="/calls" className="dd-more" onClick={close}>Show more calls & meetings →</Link>
      </>)}
    </Dropdown>
  );
}

export function ProfileMenu() {
  const { open } = useModal();
  const [name, setName] = useState(USER.name);
  useEffect(() => {
    const sync = () => { try { setName(JSON.parse(localStorage.getItem("aambu-operator-profile") || "{}").name || USER.name); } catch { setName(USER.name); } };
    sync(); window.addEventListener("aambu-profile-updated", sync);
    return () => window.removeEventListener("aambu-profile-updated", sync);
  }, []);
  const initials = name.replace(/^Dr\.\s*/, "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 3).join("");
  const links: [string, string, string][] = [["My Profile", "/my-profile", "patient"], ["Notifications", "/notifications-and-alerts", "notifications"], ["Settings", "/account-settings", "settings"], ["Security & Password", "/account-settings", "security"], ["Hospital Profile", "/hospital-network-management", "hospital"], ["Help & Support", "/help-and-support", "support"]];
  return (
    <Dropdown label="Profile menu" width={270}
      trigger={<><span className="av">{initials}</span><div><b>{name}</b><span>{USER.role}</span></div><svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg></>}>
      {(close) => (<>
        <div className="dd-user"><span className="av">{initials}</span><div><b>{name}</b><span>{USER.role}</span><span>{HOSPITAL}</span></div></div>
        <ul>{links.map(([l, h, i]) => <li key={l}><Link href={h} className="dd-link" role="menuitem" onClick={close}><Icon name={i} size={16} />{l}</Link></li>)}</ul>
        <div className="dd-sep" />
        <button className="dd-link danger" role="menuitem" onClick={() => { close(); open("logout"); }}><Icon name="logout" size={16} />Logout</button>
      </>)}
    </Dropdown>
  );
}
