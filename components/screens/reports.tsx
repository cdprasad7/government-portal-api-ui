"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart } from "../charts";
import { Card, Select } from "../ui";
import { Details, Empty, GovForm, Loaded, NeedId, Records, Split, Stats, useId, type FormValues } from "../gov-bits";
import { useDialog } from "../gov-popups";
import { loadTrips, tripHref } from "./operations";
import { call, count, day, gov, isOpen, label, names, seg, soft, text, useLoad, when, type Report } from "@/lib/gov-data";

/* ---------- analytics ---------- */
/* label: [number of bars, days in each bar] */
const PERIODS: Record<string, [number, number]> = { "Last 7 days": [7, 1], "Last 14 days": [14, 1], "Last 5 weeks": [5, 7], "Last 13 weeks": [13, 7] };

export function Analytics() {
  const [period, setPeriod] = useState("Last 5 weeks");
  const q = useLoad(async () => { const [t, hospitals] = await Promise.all([loadTrips(), soft(gov.hospitals())]); return { trips: t.trips, hospital: names(hospitals, (d) => d.name), vehicle: names(t.fleet, (d) => d.registration_no) }; });
  return <Loaded q={q}>{({ trips, hospital, vehicle }) => {
    const [bars, step] = PERIODS[period];
    /* edge(0) is midnight tonight; edge(n) is n bars earlier */
    const edge = (n: number) => { const d = new Date(); d.setHours(24, 0, 0, 0); d.setDate(d.getDate() - n * step); return d; };
    const between = (a: Date, b: Date) => trips.filter((t) => { const x = Date.parse(t.created_at); return x >= +a && x < +b; });
    const rows = between(edge(bars), edge(0));
    const volume = Array.from({ length: bars }, (_, i) => [edge(bars - i).toLocaleDateString("en-IN", bars > 10 ? { day: "numeric", month: "numeric" } : { day: "numeric", month: "short" }), between(edge(bars - i), edge(bars - i - 1)).length] as const);
    return (
      <>
        <Card><div className="g-filter"><Select label="Period" options={Object.keys(PERIODS)} value={period} onChange={(e) => setPeriod(e.target.value)} /></div></Card>
        <div className="mt"><Stats items={[["emergency", rows.length, "Incidents", "red"], ["ambulance", rows.filter((t) => t.data.vehicle_id).length, "Ambulance Assigned", "teal"], ["success", rows.filter((t) => t.status === "completed").length, "Completed", "green"], ["trip_history", rows.filter(isOpen).length, "Still Open", "amber"]]} /></div>
        <div className="grid g2 mt">
          <Card title={step === 1 ? "Incidents per Day" : "Incidents per Week"} icon="analytics">{rows.length ? <BarChart data={volume.map((v) => v[1])} labels={volume.map((v) => v[0])} height={190} /> : <Empty icon="analytics">No incidents were reported in this period.</Empty>}</Card>
          <Card title="Incidents by Type" icon="emergency"><Split rows={count(rows, (t) => label(t.data.emergency_type))} small="Incidents" /></Card>
          <Card title="Incidents by Status" icon="records"><Split rows={count(rows, (t) => label(t.status))} small="Incidents" /></Card>
          <Card title="Incidents by Priority" icon="warning"><Split rows={count(rows, (t) => t.data.priority ? label(t.data.priority) : "Not recorded")} small="Incidents" /></Card>
          <Tally title="Hospitals Receiving Patients" icon="hospital" rows={count(rows.filter((t) => t.data.hospital_id), (t) => hospital(t.data.hospital_id))} />
          <Tally title="Busiest Ambulances" icon="ambulance" rows={count(rows.filter((t) => t.data.vehicle_id), (t) => vehicle(t.data.vehicle_id))} />
        </div>
      </>
    );
  }}</Loaded>;
}
const Tally = ({ title, icon, rows }: { title: string; icon: string; rows: [string, number][] }) => <Card title={title} icon={icon}>{rows.length ? <div className="col" style={{ gap: 12 }}>{rows.slice(0, 6).map(([l, v]) => <div key={l} className="row between"><span>{l}</span><b>{v}</b></div>)}</div> : <Empty icon={icon}>No records in this period.</Empty>}</Card>;

/* ---------- reports ---------- */
const reportHref = (r: { id: string }) => `/report-preview?id=${seg(r.id)}`;
const covers = ({ data: d }: Report) => d.start_at || d.end_at ? `${when(d.start_at, true)} – ${when(d.end_at, true)}` : "All dates";

export function Reports() {
  const q = useLoad(async () => { const [rows, d] = await Promise.all([gov.reports(), soft(gov.districts())]); return { rows, district: names(d, (x) => x.name) }; });
  return <Loaded q={q}>{({ rows, district }) => <Records name="Reports" rows={rows} href={reportHref} cols={[
    { h: "Report", f: (r) => label(r.data.report_type), filter: true }, { h: "Period", f: covers }, { h: "District", f: (r) => r.data.district_id ? district(r.data.district_id) : "All districts", filter: true },
    { h: "Notes", f: (r) => text(r.data.notes) }, { h: "Created", f: (r) => when(r.created_at) }]} />}</Loaded>;
}
export function ReportConfig() {
  const router = useRouter(); const dialog = useDialog(); const q = useLoad(() => gov.districts());
  const save = async (v: FormValues) => {
    if (String(v.start_at) > String(v.end_at)) throw new Error("The start date must be before the end date.");
    const r = await call<Report>("government/reports", "POST", { ...v, output_format: "CSV", include_tables: true });
    dialog({ icon: "reports", title: "Report saved", text: "Open it to check the incidents it covers and export them.", confirm: "Open report", cancel: "Close", run: () => router.push(reportHref(r)) });
  };
  return <Loaded q={q}>{(districts) => <GovForm submit="Save Report" onSave={save} sections={[{ title: "Report", icon: "reports", fields: [
    { n: "report_type", l: "Report type", t: "select", req: true, o: ["Emergency response", "Hospital transfers", "Ambulance utilisation"].map((x) => [x, x]) },
    { n: "district_id", l: "District", t: "select", o: districts.map((d) => [d.id, d.data.name ?? d.id]), help: "Leave as Not specified to cover all districts." },
    { n: "start_at", l: "From", t: "date", req: true }, { n: "end_at", l: "To", t: "date", req: true, def: day(new Date()) }, { n: "notes", l: "Notes", t: "textarea" }] }]} />}</Loaded>;
}
export function ReportPreview() { const id = useId(); return id ? <ReportView id={id} /> : <NeedId list="/reports" what="a report" />; }
function ReportView({ id }: { id: string }) {
  const q = useLoad(async () => { const [r, t, d] = await Promise.all([gov.report(id), loadTrips(), soft(gov.districts())]); return { r, ...t, district: names(d, (x) => x.name) }; }, id);
  return <Loaded q={q}>{({ r, trips, cols, district }) => {
    const { start_at: from, end_at: to, district_id } = r.data;
    const rows = trips.filter((t) => (!from || day(t.created_at) >= day(from)) && (!to || day(t.created_at) <= day(to)) && (!district_id || t.data.district_id === district_id));
    return (
      <>
        <Details title={label(r.data.report_type)} icon="reports" items={[["Period", covers(r)], ["District", district_id ? district(district_id) : "All districts"], ["Created", when(r.created_at)], ["Notes", text(r.data.notes)]]} />
        <div className="mt"><Stats items={[["emergency", rows.length, "Incidents", "red"], ["ambulance", rows.filter((t) => t.data.vehicle_id).length, "Ambulance Assigned", "teal"], ["hospital", rows.filter((t) => t.data.hospital_id).length, "Hospital Assigned", "blue"], ["success", rows.filter((t) => t.status === "completed").length, "Completed", "green"]]} /></div>
        <div className="mt"><Records title="Incidents in This Report" icon="records" name={`${r.data.report_type ?? "report"}-${id.slice(0, 8)}`} rows={rows} cols={cols} href={tripHref} /></div>
      </>
    );
  }}</Loaded>;
}
