import { LocalLabel } from "./i18n";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { PageArt } from "./art";
import type { CSSProperties, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

/* ---------- icons & logo ---------- */
export function Icon({ name, size = 20, color, className }: { name: string; size?: number; color?: string; className?: string }) {
  const url = `url(/icons/${name}.svg)`;
  const style: CSSProperties = { display: "inline-block", width: size, height: size, flex: "none", background: color ?? "currentColor", WebkitMask: `${url} center/contain no-repeat`, mask: `${url} center/contain no-repeat` };
  return <span aria-hidden className={className} style={style} />;
}

export function Logo({ sub = "Government Portal", href = "/dashboard" }: { sub?: string; href?: string }) {
  return (
    <Link href={href} className="brand" aria-label={`${BRAND.name} home`}>
      <img className="mark" src={BRAND.logo} alt="" width={40} height={40} />
      <span className="bt"><b>{BRAND.name}</b><small>{sub}</small></span>
    </Link>
  );
}

/* ---------- buttons ---------- */
type Variant = "primary" | "teal" | "danger" | "outline" | "outline-red" | "green";
export function Btn({ href, variant = "primary", size, icon, block, children, ...rest }: { href?: string; variant?: Variant; size?: "sm"; icon?: string; block?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = `btn btn-${variant}${size ? " btn-sm" : ""}${block ? " btn-block" : ""}`;
  const inner = <>{icon && <Icon name={icon} size={size ? 15 : 18} />}<LocalLabel>{children}</LocalLabel></>;
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  return <button type="button" className={cls} {...rest}>{inner}</button>;
}
export function IconBtn({ icon, label, onClick, color }: { icon: string; label: string; onClick?: () => void; color?: string }) {
  return <button type="button" className="iconbtn" aria-label={label} title={label} onClick={onClick} style={color ? { color } : undefined}><Icon name={icon} size={17} /></button>;
}

/* ---------- layout ---------- */
export function PageHead({ title, sub, icon, actions, crumbs, tone = "var(--teal)" }: { title: string; sub?: string; icon?: string; actions?: ReactNode; crumbs?: [string, string?][]; tone?: string }) {
  return (
    <>
      {crumbs && <nav className="crumbs" aria-label="Breadcrumb">{crumbs.map(([l, h], i) => <span key={l}>{h ? <Link href={h}>{l}</Link> : l}{i < crumbs.length - 1 && " / "}</span>)}</nav>}
      <header className="ph">
        {icon && <div className="ico" style={{ ["--tone" as string]: tone }}><Icon name={icon} size={24} /></div>}
        <div className="ph-t"><h1><LocalLabel>{title}</LocalLabel></h1>{sub && <p><LocalLabel>{sub}</LocalLabel></p>}</div>
        {actions && <div className="actions">{actions}</div>}
        <PageArt icon={icon ?? "hospital"} className="ph-art" />
      </header>
    </>
  );
}
export function Card({ title, icon, action, children, className = "", style }: { title?: string; icon?: string; action?: ReactNode; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <section className={`card ${className}`} style={style}>
      {title && <div className="card-h"><h2>{icon && <span className="hic"><Icon name={icon} size={16} /></span>}<LocalLabel>{title}</LocalLabel></h2>{action}</div>}
      {children}
    </section>
  );
}
export function Stat({ icon, value, label, delta, tone = "teal" }: { icon: string; value: ReactNode; label: string; delta?: string; tone?: "teal" | "red" | "green" | "amber" | "blue" | "purple" }) {
  return (
    <div className={`stat tone-${tone}`}>
      <div className="si"><Icon name={icon} size={24} /></div>
      <div><div className="v">{value}</div><div className="l"><LocalLabel>{label}</LocalLabel></div>{delta && <div className="d">{delta}</div>}</div>
    </div>
  );
}
export function KV({ items }: { items: [string, ReactNode][] }) {
  return <dl className="kv">{items.map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
export function Avatar({ name, size }: { name: string; size?: "lg" }) {
  const ini = name.replace(/^(Dr\.|Nurse|Mr\.|Ms\.)\s*/, "").split(" ").map((w) => w[0]).slice(0, 2).join("");
  return <span className={`av${size ? " lg" : ""}`} aria-hidden>{ini}</span>;
}

/* ---------- badges ---------- */
type Tone = "red" | "green" | "amber" | "blue" | "teal" | "gray" | "purple";
export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) { return <span className={`badge b-${tone}`}>{children}</span>; }
const TONES: Record<string, Tone> = { Requested: "red", Searching: "red", Escalated: "red", Dispatched: "blue", "Arrived At Patient": "amber", "Picked Up": "teal", Submitted: "amber", Query: "blue", Offline: "gray", Pass: "green", Fail: "red", Ok: "green", Denied: "red", "At Scene": "amber", Transporting: "green", "Hospital Handover": "teal", Available: "green", "On Duty": "blue", "Off Duty": "gray", Maintenance: "gray", "Pending Verification": "amber", "Under Review": "blue", Approved: "green", Rejected: "red", Success: "green", Failed: "red", Present: "green", Absent: "red", Late: "amber", Inactive: "gray", Pending: "amber", Active: "green", "At Hospital": "blue", "On Trip": "blue", Verified: "green", Critical: "red", High: "red", "High Priority": "red", Emergency: "red", Medium: "amber", Low: "green", Stable: "green", New: "red", Incoming: "red", "In Progress": "amber", "In Transit": "blue", "En Route": "blue", Arriving: "amber", "Arriving Soon": "amber", Accepted: "green", Completed: "green", Admitted: "blue", Delayed: "red", Cancelled: "gray", Closed: "gray", Away: "amber", Missed: "red", Scheduled: "blue", Joining: "green", Open: "blue", Resolved: "green", Discharged: "green", "Under Observation": "amber", "In Treatment": "blue", Trusted: "green", Reserved: "amber", Occupied: "red", Activated: "green" };
export function Status({ v }: { v: string }) { return <Badge tone={TONES[v] ?? "gray"}>{v}</Badge>; }
export function Ward({ code }: { code: string }) {
  const c: Record<string, string> = { ER: "#E11D48", ICU: "#0284C7", HDU: "#7C3AED", GW: "#16A34A", OT: "#F59E0B", ISO: "#64748B" };
  return <span className="ward" style={{ background: c[code] ?? "#64748B" }}>{code}</span>;
}

/* ---------- forms ---------- */
export function Field({ label, req, help, children, id }: { label: string; req?: boolean; help?: string; children: ReactNode; id?: string }) {
  return <div className="field"><label htmlFor={id}><LocalLabel>{label}</LocalLabel>{req && <span className="req"> *</span>}</label>{children}{help && <span className="help">{help}</span>}</div>;
}
export function Input({ label, req, help, icon, trail, ...p }: { label?: string; req?: boolean; help?: string; icon?: string; trail?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = p.id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : undefined);
  const el = <div className="input-wrap">{icon && <span className="lead"><Icon name={icon} size={18} /></span>}<input id={id} className="input" style={icon ? undefined : { paddingLeft: 14 }} {...p} />{trail && <span className="trail">{trail}</span>}</div>;
  return label ? <Field label={label} req={req} help={help} id={id}>{el}</Field> : el;
}
export function Select({ label, req, options, ...p }: { label?: string; req?: boolean; options: string[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = p.id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : undefined);
  const el = <select id={id} className="select" {...p}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  return label ? <Field label={label} req={req} id={id}>{el}</Field> : el;
}
export function TextArea({ label, req, ...p }: { label: string; req?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return <Field label={label} req={req} id={id}><textarea id={id} className="textarea" {...p} /></Field>;
}
export function Check({ children, ...p }: { children: ReactNode } & InputHTMLAttributes<HTMLInputElement>) { return <label className="check"><input type="checkbox" {...p} />{children}</label>; }
export function Toggle({ label, ...p }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return <label className="row between" style={{ fontSize: "var(--fs-md)", padding: "6px 0" }}><span><LocalLabel>{label}</LocalLabel></span><span className="toggle"><input type="checkbox" role="switch" {...p} /><span /></span></label>;
}
export function SearchBar({ placeholder = "Search…", ...p }: { placeholder?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return <div className="searchbar"><span className="lead"><Icon name="search" size={17} /></span><input className="input" type="search" aria-label={placeholder} placeholder={placeholder} {...p} /></div>;
}

/* ---------- data display ---------- */
export { DataTable } from "./data-table";
export function Bar({ pct, color }: { pct: number; color?: string }) {
  const c = color ?? (pct >= 85 ? "var(--emergency)" : pct >= 70 ? "var(--warning)" : "var(--success)");
  return <div className="row" style={{ gap: 8 }}><div className="bar" style={{ flex: 1 }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%`, background: c }} /></div><b style={{ fontSize: "var(--fs-xs)", minWidth: 32 }}>{pct}%</b></div>;
}
export type Step = { label: string; time?: string; state: "done" | "now" | "todo" };
export function Steps({ items, teal }: { items: Step[]; teal?: boolean }) {
  return <ol className={`steps${teal ? " teal" : ""}`} style={{ listStyle: "none" }}>{items.map((s, i) => <li key={s.label} className={`st ${s.state}`} aria-current={s.state === "now" ? "step" : undefined}><span className="dotc">{s.state === "done" ? "✓" : i + 1}</span>{s.label}{s.time && <span className="t">{s.time}</span>}</li>)}</ol>;
}
export function Checklist({ items, done = true }: { items: string[]; done?: boolean }) {
  return <ul className="checklist">{items.map((t) => <li key={t}><span className="tick" style={done ? undefined : { background: "var(--border-2)" }}>✓</span>{t}</li>)}</ul>;
}
export function Timeline({ items }: { items: [string, string][] }) {
  return <ul className="timeline">{items.map(([t, d]) => <li key={t + d}><time>{t}</time>{d}</li>)}</ul>;
}
export function Callout({ tone, icon, children }: { tone: "red" | "green" | "amber" | "blue"; icon?: string; children: ReactNode }) {
  const c = { red: "var(--emergency)", green: "var(--success)", amber: "var(--warning)", blue: "var(--info)" }[tone];
  return <div className={`callout ${tone}`} role={tone === "red" ? "alert" : "status"}>{icon && <Icon name={icon} size={20} color={c} />}<div>{children}</div></div>;
}
export function Vital({ label, value, unit, tone }: { label: string; value: ReactNode; unit: string; tone?: string }) {
  return <div className="vital"><span><LocalLabel>{label}</LocalLabel></span><b style={tone ? { color: tone } : undefined}>{value}</b><span>{unit}</span></div>;
}
