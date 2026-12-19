"use client";
/* Building blocks shared by the government screens. */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Btn, Callout, Card, DataTable, Icon, KV, Select, Stat, Status } from "./ui";
import { PageArt } from "./art";
import { Donut } from "./charts";
import { text } from "@/lib/gov-data";

/* ---------- loading and errors ---------- */
type Loading<T> = { data: T | null; error: string; reload: () => void };
export function Loaded<T>({ q, children }: { q: Loading<T>; children: (data: T) => ReactNode }) {
  const retry = <button type="button" className="textbtn" onClick={q.reload}>Try again</button>;
  if (q.data == null) return q.error
    ? <Callout tone="red" icon="warning"><b>Could not load this page.</b> {q.error} {retry}</Callout>
    : <div className="g-loading" role="status"><span className="sr">Loading data…</span><i /><i /><i /></div>;
  return <>{q.error && <div className="g-stale"><Callout tone="amber" icon="warning">Not updating: {q.error} The figures below are from the last successful update. {retry}</Callout></div>}{children(q.data)}</>;
}
export function Empty({ children, icon = "records" }: { children: ReactNode; icon?: string }) {
  return <div className="g-empty"><PageArt icon={icon} /><p>{children}</p></div>;
}

/** Reads ?id= for a detail screen. */
export const useId = () => useSearchParams().get("id") ?? "";
export function NeedId({ list, what }: { list: string; what: string }) {
  return <Card><Empty>Choose {what} from the list to see its details.<br /><Btn href={list} variant="outline">Open the list</Btn></Empty></Card>;
}

/* ---------- figures ---------- */
export type StatItem = [icon: string, value: ReactNode, label: string, tone: "teal" | "red" | "green" | "amber" | "blue" | "purple", delta?: string];
export const Stats = ({ items }: { items: StatItem[] }) => <div className="g-stats">{items.map(([icon, value, label, tone, delta]) => <Stat key={label} icon={icon} value={value} label={label} tone={tone} delta={delta} />)}</div>;

const COLORS = ["var(--teal-l)", "var(--info)", "var(--amber)", "var(--emergency)", "var(--purple)", "var(--hint)"];
/** Donut and legend. Anything past the fifth group is added together as Other. */
export function Split({ rows, small, icon }: { rows: [string, number][]; small: string; icon?: string }) {
  const total = rows.reduce((a, r) => a + r[1], 0);
  if (!total) return <Empty icon={icon}>No records in this period.</Empty>;
  const parts = rows.length > 6 ? [...rows.slice(0, 5), ["Other", rows.slice(5).reduce((a, r) => a + r[1], 0)] as [string, number]] : rows;
  return (
    <div className="capacity">
      <Donut size={148} stroke={20} segments={parts.map(([l, v], i) => ({ l, v, c: COLORS[i] }))} center={{ big: String(total), small }} />
      <ul className="legend">{parts.map(([l, v], i) => <li key={l}><i style={{ background: COLORS[i] }} />{l}<b>{v}</b></li>)}</ul>
    </div>
  );
}

/* ---------- lists ---------- */
/* `f` is the plain value (also used by the filter); `v` draws the cell when it needs more than text. */
export type Col<T> = { h: string; f?: (r: T) => string; v?: (r: T) => ReactNode; filter?: boolean };
export const statusCol = <T,>(f: (r: T) => string, h = "Status"): Col<T> => ({ h, f, v: (r) => <Status v={f(r)} />, filter: true });

export function Records<T extends { id: string }>({ rows, cols, href, title, icon, name }: { rows: T[]; cols: Col<T>[]; href?: (r: T) => string; title?: string; icon?: string; name: string }) {
  const [pick, setPick] = useState<Record<string, string>>({});
  /* Filter choices are the values present in the data; a filter with one choice is not shown. */
  const filters = cols.filter((c) => c.filter && c.f).map((c) => ({ c, o: [...new Set(rows.map(c.f!))].filter((x) => x !== "—").sort() })).filter((x) => x.o.length > 1);
  const shown = rows.filter((r) => filters.every(({ c }) => !pick[c.h] || c.f!(r) === pick[c.h]));
  return (
    <Card title={title} icon={icon}>
      {filters.length > 0 && <div className="g-filter">
        {filters.map(({ c, o }) => <Select key={c.h} label={c.h} options={["All", ...o]} value={pick[c.h] || "All"} onChange={(e) => setPick((p) => ({ ...p, [c.h]: e.target.value === "All" ? "" : e.target.value }))} />)}
        <div className="g-fbtn"><Btn variant="outline" icon="refresh" disabled={!Object.values(pick).some(Boolean)} onClick={() => setPick({})}>Clear filters</Btn></div>
      </div>}
      <DataTable title={name} head={[...cols.map((c) => c.h), ...(href ? ["Actions"] : [])]}
        rows={shown.map((r) => [...cols.map((c) => (c.v ?? c.f!)(r)), ...(href ? [<Link key="a" className="iconbtn" href={href(r)} aria-label="View details" title="View details"><Icon name="eye" size={17} /></Link>] : [])])} />
      {rows.length >= 200 && <p className="help mt">The server returns at most 200 records for each list, so totals here cover those records only.</p>}
    </Card>
  );
}

/* ---------- details ---------- */
export const Details = ({ title, icon, items }: { title: string; icon: string; items: [string, ReactNode][] }) => <Card title={title} icon={icon}><KV items={items.map(([k, v]) => [k, v == null || v === "" ? "—" : v])} /></Card>;
/** Link to a submitted file, only if it is a web address. */
export const FileLink = ({ url }: { url?: unknown }) => typeof url === "string" && /^https?:\/\//i.test(url) ? <a className="link" href={url} target="_blank" rel="noopener noreferrer">Open file</a> : <>{url ? text(url) : "Not submitted"}</>;

/* ---------- forms ---------- */
export type FormField = { n: string; l: string; t?: "select" | "textarea" | "date" | "number" | "email" | "tel" | "password"; o?: [string, string][]; req?: boolean; ph?: string; help?: string; def?: string | number; min?: number; max?: number; step?: string; wide?: boolean; auto?: string };
export type FormValues = Record<string, string | number>;

/** Sends only the fields that were filled in. Errors from the server appear above the buttons. */
export function GovForm({ sections, submit, onSave, resetOnSave = true }: { sections: { title: string; icon: string; fields: FormField[] }[]; submit: string; onSave: (v: FormValues) => Promise<void>; resetOnSave?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fields = sections.flatMap((s) => s.fields);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget; const raw = new FormData(form); const values: FormValues = {};
    for (const f of fields) {
      let v = String(raw.get(f.n) ?? "");
      if (f.t !== "password") v = v.trim();
      if (f.t === "tel") v = v.replace(/[\s()-]/g, "");
      if (v) values[f.n] = f.t === "number" ? Number(v) : v;
    }
    setBusy(true); setErr("");
    try { await onSave(values); if (resetOnSave) form.reset(); } catch (x) { setErr(x instanceof Error ? x.message : "Could not save"); }
    setBusy(false);
  };
  const input = (f: FormField) => {
    const p = { id: f.n, name: f.n, required: f.req, defaultValue: f.def, "aria-describedby": f.help ? `${f.n}-help` : undefined };
    if (f.t === "select") return <select {...p} className="select"><option value="">{f.req ? "Choose…" : "Not specified"}</option>{f.o!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
    if (f.t === "textarea") return <textarea {...p} className="textarea" placeholder={f.ph} maxLength={4000} />;
    return <input {...p} className="input" style={{ paddingLeft: 14 }} type={f.t ?? "text"} placeholder={f.ph} min={f.min} max={f.max} step={f.step} autoComplete={f.auto ?? "off"}
      {...(f.t === "tel" ? { pattern: "[+0-9 \\(\\)\\-]{10,20}", title: "10 to 15 digits, with + if needed" } : {})} />;
  };
  return (
    <form onSubmit={save}>
      {sections.map((s) => <Card key={s.title} title={s.title} icon={s.icon} className="mt"><div className="grid g2" style={{ gap: 14 }}>
        {s.fields.map((f) => <div key={f.n} className="field" style={f.wide || f.t === "textarea" ? { gridColumn: "1 / -1" } : undefined}><label htmlFor={f.n}>{f.l}{f.req && <span className="req"> *</span>}</label>{input(f)}{f.help && <span id={`${f.n}-help`} className="help">{f.help}</span>}</div>)}
      </div></Card>)}
      {err && <div className="mt"><Callout tone="red" icon="warning">{err}</Callout></div>}
      <div className="g-formbar"><Btn variant="outline" type="reset" disabled={busy} onClick={() => setErr("")}>Clear</Btn><Btn variant="danger" icon="success" type="submit" disabled={busy}>{busy ? "Saving…" : submit}</Btn></div>
    </form>
  );
}
