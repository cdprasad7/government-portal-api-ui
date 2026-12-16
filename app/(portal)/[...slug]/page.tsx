"use client";

import Link from "next/link";
import { GovPhase14, phase14Slugs } from "@/components/gov-phase14";
import { GovPhase13, phase13Slugs } from "@/components/gov-phase13";
import { GovPhase12, phase12Slugs } from "@/components/gov-phase12";
import { GovPhase11, phase11Slugs } from "@/components/gov-phase11";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { GovHospitalCapacity } from "@/components/gov-hospital-capacity";
import { GovHospitals } from "@/components/gov-hospitals";
import { GovHospitalDetails } from "@/components/gov-hospital-details";
import { GovHospitalApprovals } from "@/components/gov-hospital-approvals";
import { GovIncidentCreate } from "@/components/gov-incident-create";
import { GovHospitalRegistration } from "@/components/gov-hospital-registration";
import { GovHospitalAdd } from "@/components/gov-hospital-add";
import {
  Bar,
  Btn,
  Callout,
  Card,
  DataTable,
  Field,
  Icon,
  PageHead,
  Select,
  Stat,
  Status,
  Toggle,
} from "@/components/ui";

import {
  BarChart,
  Donut,
  LineChart,
} from "@/components/charts";

import { GovMap } from "@/components/gov-map";

import {
  useGovPopup,
  type PopupId,
} from "@/components/gov-popups";

import {
  alertItems,
  bySlug,
  HOSPITALS,
  ROLE_MATRIX,
  type FormField,
  type ScreenDef,
} from "@/lib/gov";

import { GovIncidents } from "@/components/gov-incidents";
import { GovIncidentDetails } from "@/components/gov-incident-details";
import { GovOperationsLive } from "@/components/gov-operations-live";
import { GovFleetLive } from "@/components/gov-fleet-live";
import { GovAmbulanceTracking } from "@/components/gov-ambulance-tracking";
const SEV: Record<string, string> = { Critical: "red", High: "amber", Medium: "amber", Low: "green" };

type FilterValues = Record<string, string>;

function Filters({ s, onApply }: { s: ScreenDef; onApply: (values: FilterValues) => void }) {
  const [draft, setDraft] = useState<FilterValues>({});
  if (!s.filters) return null;
  return (
    <div className="card g-filter">
      {s.filters.map((f) => f.o.length ? <Select key={f.l} label={f.l} options={f.o} value={draft[f.l] ?? f.o[0]} onChange={(e) => setDraft((v) => ({ ...v, [f.l]: e.target.value }))} /> : <Field key={f.l} label={f.l}><div className="input-wrap"><span className="lead"><Icon name="search" size={17} /></span><input className="input" value={draft[f.l] ?? ""} onChange={(e) => setDraft((v) => ({ ...v, [f.l]: e.target.value }))} placeholder={`${f.l}...`} /></div></Field>)}
      <div className="g-fbtn"><Btn variant="danger" icon="filter" onClick={() => onApply(draft)}>Apply Filters</Btn><Btn variant="outline" icon="refresh" onClick={() => { setDraft({}); onApply({}); }}>Reset</Btn></div>
    </div>
  );
}

function cell(v: string | number, col: number, s: ScreenDef) {
  const t = s.table!;
  if (v === "view") return <span className="g-act"><Link href={t.link ?? "#"} aria-label="View details" title="View"><Icon name="eye" size={17} /></Link><button aria-label="More actions" title="More">⋮</button></span>;
  if (t.sev?.includes(col)) return <span className={`sev ${SEV[String(v)] ?? "amber"}`}>{v}</span>;
  if (t.status?.includes(col)) return <Status v={String(v)} />;
  return v;
}
function filteredRows(s: ScreenDef, filters: FilterValues) {
  if (!s.table) return [];
  const t = s.table;
  return t.rows.filter((row) => Object.entries(filters).every(([label, raw]) => {
    const value = raw.trim().toLowerCase();
    if (!value || value.startsWith("all ") || value === "all" || label === "Date Range") return true;
    const headers = t.head.map((h) => h.toLowerCase());
    const labelKey = label.toLowerCase().replace(/^(search |operational |duty )/, "");
    let columns = headers.map((h, i) => ({ h, i })).filter(({ h }) => h.includes(labelKey) || labelKey.includes(h));
    if (label === "District") columns = headers.map((h, i) => ({ h, i })).filter(({ h }) => h.includes("district") || h.includes("location") || h.includes("address"));
    if (label.startsWith("Search ")) columns = headers.map((h, i) => ({ h, i })).filter(({ h }) => h !== "actions");
    if (!columns.length) return true;
    return columns.some(({ i }) => String(row[i] ?? "").toLowerCase().includes(value));
  }));
}
function Table({ s, filters = {} }: { s: ScreenDef; filters?: FilterValues }) {
  if (!s.table) return null;
  const t = s.table;
  const rows = filteredRows(s, filters);
  return <Card><div className="row between g-tt"><b>Total Records: <span style={{ color: "var(--emergency)" }}>{rows.length}</span></b></div>
    <DataTable pageSize={10} head={t.head.map((h) => (h === "Actions" ? "Actions" : h))} rows={rows.map((r) => r.map((v, c) => cell(v, c, s)))} /></Card>;
}
function Stats({ s }: { s: ScreenDef }) {
  if (!s.stats) return null;
  return <div className="g-stats" style={{ marginBottom: 16 }}>{s.stats.map(([i, v, l, t, d]) => <Stat key={l} icon={i} value={v} label={l} tone={t} delta={d} />)}</div>;
}

function FormView({ s }: { s: ScreenDef }) {
  const { show } = useGovPopup();
  const [tog, setTog] = useState(true);
  const fld = (f: FormField) => {
    const id = f.l.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const lab = <label htmlFor={id}>{f.l}{f.req && <span className="req"> *</span>}</label>;
    let el;
    if (f.t === "select") el = <select id={id} className="select">{f.o!.map((o) => <option key={o}>{o}</option>)}</select>;
    else if (f.t === "textarea") el = <textarea id={id} className="textarea" placeholder={f.ph} />;
    else if (f.t === "file") el = <label className="g-file"><Icon name="download" size={18} /> Upload file (PDF / JPG, max 5 MB)<input id={id} type="file" hidden /></label>;
    else el = <input id={id} className="input" style={{ paddingLeft: 14 }} placeholder={f.ph} />;
    return <div key={f.l} className="field" style={f.span ? { gridColumn: "1 / -1" } : undefined}>{lab}{el}</div>;
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (s.submit) show(s.submit.popup as PopupId); }}>
      {s.sections!.map((sec) => <Card key={sec.title} title={sec.title} icon={sec.icon} className="mt0"><div className="grid g2" style={{ gap: 14 }}>{sec.fields.map(fld)}</div></Card>)}
      {s.slug.endsWith("settings") && <Card title="Notifications & Security" icon="notifications"><Toggle label="Email alerts for critical incidents" checked={tog} onChange={() => setTog(!tog)} /><Toggle label="SMS alerts for ICU shortage" defaultChecked /><Toggle label="Two-factor authentication (2FA)" defaultChecked /></Card>}
      <div className="g-formbar"><Btn variant="outline" type="reset">Cancel</Btn>{s.submit && <Btn variant="danger" icon="success" type="submit">{s.submit.label}</Btn>}</div>
    </form>
  );
}

function DetailView({ s }: { s: ScreenDef }) {
  const map = s.slug === "ambulance-tracking" || s.slug === "incident-details";
  return (
    <>
      <div className="grid g2" style={{ gap: 16 }}>
        {s.kv!.map((k) => <Card key={k.title} title={k.title} icon={k.icon}><dl className="kv">{k.items.map(([a, b]) => <div key={a} style={{ display: "contents" }}><dt>{a}</dt><dd>{["Critical", "En Route", "Active", "On Trip", "On Duty", "Verified", "Pending Verification", "Pending"].includes(b) ? <Status v={b} /> : b}</dd></div>)}</dl></Card>)}
      </div>
      {map && <Card title="Live Location" icon="gps" className="mt"><GovMap height={260} /></Card>}
    </>
  );
}

function Capacity({ s }: { s: ScreenDef }) {
  return (
    <>
      <Stats s={s} />
      <div className="grid g2" style={{ gap: 16 }}>
        <Card title="Bed Occupancy by District" icon="beds"><div className="col" style={{ gap: 12 }}>{[["Kolkata", 91], ["Howrah", 84], ["North 24 Parganas", 77], ["Darjeeling", 66], ["Bardhaman", 58], ["Malda", 49]].map(([d, p]) => <div key={d}><div className="row between small"><b>{d}</b><span>{p}%</span></div><Bar pct={Number(p)} /></div>)}</div></Card>
        <Card title="Hospitals Needing Attention" icon="warning"><div className="col" style={{ gap: 10 }}>
          <Callout tone="red" icon="warning"><b>S.S.K.M. Hospital, Kolkata</b><br />ICU available 4 of 60 (6.7%)</Callout>
          <Callout tone="amber" icon="warning"><b>Howrah District Hospital</b><br />ICU available 5 of 30 (16.7%)</Callout>
          <Callout tone="blue" icon="success"><b>North Bengal Medical College</b><br />Capacity stable (66% occupied)</Callout></div></Card>
      </div>
      <Card title="Hospital Capacity Table" icon="hospital" className="mt"><DataTable pageSize={8} head={["Hospital", "District", "Type", "Total Beds", "ICU Beds", "Status"]} rows={HOSPITALS.map((r) => [r[1], r[2], r[3], r[4], r[5], <Status key="s" v={String(r[6])} />])} /></Card>
    </>
  );
}
function Analytics({ s }: { s: ScreenDef }) {
  return (
    <>
      <Stats s={s} />
      <div className="grid g2" style={{ gap: 16 }}>
        <Card title="Emergency Calls – Last 8 Weeks" icon="analytics"><LineChart color="#0E7C45" data={[1380, 1450, 1520, 1610, 1580, 1690, 1760, 1846]} labels={["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]} /></Card>
        <Card title="Incidents by Type" icon="emergency"><div className="row" style={{ alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <Donut size={140} stroke={24} segments={[{ v: 38, c: "#E5192D", l: "Medical" }, { v: 26, c: "#0E7C45", l: "Accident" }, { v: 16, c: "#F59E0B", l: "Cardiac" }, { v: 12, c: "#2563EB", l: "Maternal" }, { v: 8, c: "#7C4DDB", l: "Other" }]} center={{ big: "12.8K", small: "Calls" }} />
          <ul className="col small" style={{ gap: 6, listStyle: "none" }}>{[["Medical", 38, "#E5192D"], ["Accident", 26, "#0E7C45"], ["Cardiac", 16, "#F59E0B"], ["Maternal", 12, "#2563EB"], ["Other", 8, "#7C4DDB"]].map(([l, v, c]) => <li key={String(l)}><i className="dotc2" style={{ background: String(c) }} />{l} <b>{v}%</b></li>)}</ul></div></Card>
        <Card title="Avg Response Time by District (min)" icon="success"><BarChart color="#14A05A" data={[4.2, 4.9, 5.4, 6.1, 5.2, 7.4]} labels={["KOL", "HWH", "HGL", "N24", "BDN", "DJL"]} /></Card>
        <Card title="Ambulance Utilisation" icon="ambulance"><BarChart color="#2563EB" data={[72, 78, 81, 69, 75, 83, 77]} labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} /></Card>
      </div>
      {s.table && <div className="mt"><Table s={s} /></div>}
    </>
  );
}

function Matrix() {
  const { roles, modules, grid } = ROLE_MATRIX;
  return (
    <>
      <div className="g-stats" style={{ marginBottom: 16 }}>{[["security", "4", "Administrators", "red"], ["care_team", "12", "Department Managers", "teal"], ["records", "38", "Officers", "blue"], ["analytics", "32", "Analysts / Auditors", "purple"]].map(([i, v, l, t]) => <Stat key={l} icon={i} value={v} label={l} tone={t as "red"} />)}</div>
      <Card title="Module Access Matrix" icon="security"><div className="tablewrap"><table className="g-matrix"><thead><tr><th>Module</th>{roles.map((r) => <th key={r}>{r}</th>)}</tr></thead>
        <tbody>{modules.map((m, i) => <tr key={m}><td><b>{m}</b></td>{roles.map((r, j) => <td key={r}><input type="checkbox" defaultChecked={!!grid[i][j]} aria-label={`${r} access to ${m}`} /></td>)}</tr>)}</tbody></table></div>
        <div className="g-formbar"><Btn variant="outline">Reset</Btn><Btn variant="danger" icon="success">Save Permissions</Btn></div></Card>
    </>
  );
}

function Preview() {
  const { show } = useGovPopup();
  return (
    <Card title="Emergency Response Performance Report" icon="records" action={<span className="row" style={{ gap: 8 }}><Link href="/reports" className="btn btn-outline btn-sm">‹ Back</Link><Btn size="sm" variant="danger" icon="download" onClick={() => show("report-done")}>Export</Btn></span>}>
      <p className="small muted">Period: 01 – 30 Nov 2026 · Region: Statewide · Generated by Govt. Admin</p>
      <div className="g-stats mt">{[["emergency", "12,846", "Total Calls", "red"], ["ambulance", "11,327", "Dispatches", "teal"], ["success", "4.8 min", "Avg Response", "green"], ["hospital", "10,985", "Transfers", "blue"]].map(([i, v, l, t]) => <Stat key={l} icon={i} value={v} label={l} tone={t as "red"} />)}</div>
      <div className="mt"><LineChart color="#0E7C45" data={[320, 340, 310, 360, 380, 350, 410, 390, 420]} labels={["1", "4", "7", "10", "13", "16", "19", "22", "25"]} /></div>
    </Card>
  );
}

function AlertsView({ s }: { s: ScreenDef }) {
  return (<><Stats s={s} /><Card title="All Alerts" icon="notifications"><ul className="g-alerts big">{[...alertItems, ...alertItems.slice(0, 3)].map(([t, m, tm], i) => <li key={i} className={t}><Icon name={t === "green" || t === "blue" ? "success" : "warning"} size={18} /><span>{m}</span><time>{tm}</time></li>)}</ul></Card></>);
}

function MapView2({ s, filters, onApply }: { s: ScreenDef; filters: FilterValues; onApply: (values: FilterValues) => void }) {
  const incidentIds = Object.keys(filters).length ? filteredRows(s, filters).map((row) => String(row[0])) : undefined;
  return (<><Stats s={s} /><Filters s={s} onApply={onApply} /><Card title="Live Map" icon="location" className="mt0"><GovMap height={360} incidentIds={incidentIds} /><div className="g-legend"><span><i style={{ background: "#E5192D" }} />Incident</span><span><i style={{ background: "#0E7C45" }} />Ambulance</span><span><i style={{ background: "#1D7FD6" }} />Hospital</span></div></Card><div className="mt"><Table s={s} filters={filters} /></div></>);
}

function ScreenContent({ s }: { s: ScreenDef }) {
  const [filters, setFilters] = useState<FilterValues>({});
  if (s.slug === "create-incident") return <><PageHead title={s.title} sub="Create an incident for control-room follow-up." icon={s.icon}/><GovIncidentCreate /></>;
  if (phase14Slugs.includes(s.slug)) return <><PageHead title={s.title} sub={s.sub} icon={s.icon}/><GovPhase14 s={s}/></>;
  if (phase13Slugs.includes(s.slug)) return <><PageHead title={s.title} sub={s.sub} icon={s.icon}/><GovPhase13 s={s}/></>;
  if (phase12Slugs.includes(s.slug)) return <><PageHead title={s.title} sub={s.sub} icon={s.icon}/><Suspense fallback={<div>Loading...</div>}><GovPhase12 s={s}/></Suspense></>;
  if (phase11Slugs.includes(s.slug)) return <><PageHead title={s.title} sub={s.sub} icon={s.icon}/><Suspense fallback={<div>Loading...</div>}><GovPhase11 s={s}/></Suspense></>;
  const connected = ["incidents", "hospitals", "hospital-approvals", "hospitals-add", "incident-details", "ambulance-tracking", "hospital-details", "hospital-registration", "live-operations", "fleet-map", "hospital-capacity"];
  if (!connected.includes(s.slug)) return <><PageHead title={s.title} sub={s.sub} icon={s.icon} /><Callout tone="amber" icon="warning">This screen is not connected to live data yet. Records and changes are unavailable.</Callout></>;
  return (
    <>
    <PageHead
  title={s.title}
  sub={s.sub}
  icon={s.icon}
  actions={
    s.slug === "ambulance-tracking" ? (
      <>
        <Btn
          href="/fleet-map"
          size="sm"
          variant="danger"
        >
          Back to Fleet
        </Btn>

        <Btn
          size="sm"
          variant="outline"
          disabled
          title="Driver contact number is unavailable"
        >
          Contact Driver
        </Btn>
      </>
    ) : (
      null
    )
  }
/>
     {s.slug === "incidents" && <GovIncidents />}

{s.slug === "hospitals" && (
  <GovHospitals />
)}

{s.slug === "hospital-approvals" && <GovHospitalApprovals />}
{s.kind === "list" &&
  s.slug !== "hospital-approvals" &&
  s.slug !== "incidents" &&
  s.slug !== "hospitals" && (
    <>
      <Stats s={s} />
      <Filters s={s} onApply={setFilters} />
      <div className="mt0">
        <Table s={s} filters={filters} />
      </div>
    </>
)}
      {s.slug === "hospitals-add" && (
  <GovHospitalAdd />
)}

{s.kind === "form" &&
  s.slug !== "hospitals-add" && (
    <FormView s={s} />
  )}
      {s.slug === "incident-details" && (
  <Suspense fallback={<div>Loading incident...</div>}>
    <GovIncidentDetails />
  </Suspense>
)}

{s.slug === "ambulance-tracking" && (
  <Suspense fallback={<div>Loading ambulance...</div>}>
    <GovAmbulanceTracking />
  </Suspense>
)}

{s.slug === "hospital-details" && (
  <Suspense fallback={<div>Loading hospital...</div>}>
    <GovHospitalDetails />
  </Suspense>
)}

{s.slug === "hospital-registration" && <Suspense fallback={<div>Loading application...</div>}><GovHospitalRegistration /></Suspense>}
{s.kind === "detail" &&
  s.slug !== "hospital-registration" &&
  s.slug !== "incident-details" &&
  s.slug !== "ambulance-tracking" &&
  s.slug !== "hospital-details" && (
    <DetailView s={s} />
  )}
      {s.kind === "analytics" && <><Filters s={s} onApply={setFilters} /><div className="mt0"><Analytics s={s} /></div></>}
  {s.slug === "live-operations" && (
  <GovOperationsLive />
)}

{s.slug === "fleet-map" && (
  <GovFleetLive />
)}
{s.kind === "map" &&
  s.slug !== "live-operations" &&
  s.slug !== "fleet-map" && (
    <MapView2
      s={s}
      filters={filters}
      onApply={setFilters}
    />
  )}
      {s.slug === "hospital-capacity" && (
  <GovHospitalCapacity />
)}

{s.kind === "capacity" &&
  s.slug !== "hospital-capacity" && (
    <>
      <Filters s={s} onApply={setFilters} />
      <div className="mt0">
        <Capacity s={s} />
      </div>
    </>
)}
      {s.kind === "matrix" && <Matrix />}
      {s.kind === "preview" && <Preview />}
      {s.kind === "alerts" && <AlertsView s={s} />}
    </>
  );
}

export default function GovScreen() {
  const { slug } = useParams<{ slug: string[] }>();
  const s = bySlug(slug.join("/"));
  if (!s) return <PageHead title="Page not found" sub="This page does not exist in the Government Portal." icon="warning" />;
  return <ScreenContent key={s.slug} s={s} />;
}
