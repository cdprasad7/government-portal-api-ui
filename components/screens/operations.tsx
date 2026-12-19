"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Callout, Card, Icon, Status } from "../ui";
import { Details, Empty, GovForm, Loaded, NeedId, Records, Stats, statusCol, useId, type Col, type FormValues } from "../gov-bits";
import { AttentionList } from "../attention-list";
import { useDialog } from "../gov-popups";
import { useSession } from "../gov-session";
import { GovMap } from "../gov-map";
import { call, caseCode, gov, isOpen, label, mapPoints, names, seg, soft, text, useLoad, when, type Ambulance, type Hospital, type Trip } from "@/lib/gov-data";

export const tripHref = (t: { id: string }) => `/incident-details?id=${seg(t.id)}`;
const WAITING = ["requested", "searching"], MOVING = ["dispatched", "en_route", "arrived_at_patient", "picked_up"];

export function tripCols(vehicle: (id?: string) => string, hospital: (id?: string) => string, district: (id?: string) => string): Col<Trip>[] {
  return [
    { h: "Case ID", f: caseCode },
    { h: "Type", f: (t) => label(t.data.emergency_type), filter: true },
    { h: "Location", f: (t) => text(t.data.pickup_location) },
    { h: "District", f: (t) => district(t.data.district_id), filter: true },
    { h: "Priority", f: (t) => label(t.data.priority), v: (t) => t.data.priority ? <Status v={label(t.data.priority)} /> : "—", filter: true },
    { h: "Ambulance", f: (t) => vehicle(t.data.vehicle_id) },
    { h: "Hospital", f: (t) => hospital(t.data.hospital_id) },
    statusCol((t) => label(t.status)),
    { h: "Reported", f: (t) => when(t.created_at) },
  ];
}
export async function loadTrips() {
  const [trips, fleet, hospitals, districts] = await Promise.all([gov.incidents(), soft(gov.fleet()), soft(gov.hospitals()), soft(gov.districts())]);
  return { trips, fleet, cols: tripCols(names(fleet, (d) => d.registration_no), names(hospitals, (d) => d.name), names(districts, (d) => d.name)) };
}

export function LiveOperations() {
  const q = useLoad(async () => { const d = await loadTrips(); return { ...d, points: await mapPoints(d.trips, d.fleet) }; }, "", 20);
  return <Loaded q={q}>{({ trips, cols, points }) => {
    const open = trips.filter(isOpen); const n = (s: string[]) => open.filter((t) => s.includes(t.status ?? "")).length;
    return (
      <>
        <Stats items={[["emergency", open.length, "Open Incidents", "red"], ["warning", n(WAITING), "Waiting for Ambulance", "amber"], ["ambulance", n(MOVING), "Ambulance Assigned", "blue"], ["hospital", n(["at_hospital"]), "At Hospital", "teal"], ["notifications", n(["escalated"]), "Escalated", "purple"]]} />
        <Card title="Live Map" icon="location"><GovMap height={380} points={points} /></Card>
        <div className="mt"><Records title="Open Incidents" icon="emergency" name="Open incidents" rows={open} cols={cols} href={tripHref} /></div>
      </>
    );
  }}</Loaded>;
}

export function Incidents() {
  const q = useLoad(loadTrips, "", 60);
  return <Loaded q={q}>{({ trips, cols }) => {
    const n = (s: string) => trips.filter((t) => t.status === s).length;
    return (
      <>
        <Stats items={[["records", trips.length, "Total Incidents", "teal"], ["emergency", trips.filter(isOpen).length, "Open", "red"], ["success", n("completed"), "Completed", "green"], ["cancel", n("cancelled"), "Cancelled", "amber"]]} />
        <Records name="Emergency incidents" rows={trips} cols={cols} href={tripHref} />
      </>
    );
  }}</Loaded>;
}

export function IncidentDetails() {
  const id = useId();
  return id ? <Incident id={id} /> : <NeedId list="/incidents" what="an incident" />;
}
function Incident({ id }: { id: string }) {
  const q = useLoad(async () => {
    const [trip, fleet, hospitals, districts, staff, gps] = await Promise.all([gov.incident(id), soft(gov.fleet()), soft(gov.hospitals()), soft(gov.districts()), soft(gov.staff()), gov.telemetry(id).catch(() => null)]);
    return { trip, gps, points: await mapPoints([trip], fleet.filter((a) => a.id === trip.data.vehicle_id)), vehicle: names(fleet, (d) => d.registration_no), hospital: names(hospitals, (d) => d.name), district: names(districts, (d) => d.name), person: names(staff, (d) => d.full_name || d.username) };
  }, id, 20);
  return <Loaded q={q}>{({ trip, gps, points, vehicle, hospital, district, person }) => {
    const d = trip.data;
    return (
      <>
        <div className="grid g2">
          <Details title="Incident" icon="emergency" items={[["Case ID", caseCode(trip)], ["Type", label(d.emergency_type)], ["Priority", d.priority ? <Status key="p" v={label(d.priority)} /> : "—"], ["Status", <Status key="s" v={label(trip.status)} />], ["Reported", when(trip.created_at)], ["Last updated", when(trip.updated_at)]]} />
          <Details title="Location" icon="location" items={[["Pickup address", text(d.pickup_location)], ["District", district(d.district_id)], ["Coordinates", d.pickup_lat != null && d.pickup_lng != null ? `${d.pickup_lat}, ${d.pickup_lng}` : "Not recorded"]]} />
          <Details title="Patient" icon="patient" items={[["Name", text(d.patient_name)], ["Phone", text(d.patient_phone)], ["Number of patients", text(d.num_patients)], ["Summary", text(d.patient_summary)]]} />
          <Details title="Response" icon="ambulance" items={[["Ambulance", vehicle(d.vehicle_id)], ["Driver", person(d.driver_id)], ["Hospital", hospital(d.hospital_id)], ["Speed", gps?.data.speed_kmh != null ? `${gps.data.speed_kmh} km/h` : "Not reported"], ["Arrival", gps?.data.eta_mins != null ? `${gps.data.eta_mins} min` : "Not reported"], ["Position updated", when(gps?.data.recorded_at ?? gps?.created_at)]]} />
        </div>
        <Card title="Location on Map" icon="gps" className="mt"><GovMap height={300} points={points} /></Card>
      </>
    );
  }}</Loaded>;
}

const opts = (v: string[]): [string, string][] => v.map((x) => [x, label(x)]);
export function CreateIncident() {
  const router = useRouter(); const dialog = useDialog(); const { me, isAdmin } = useSession();
  const q = useLoad(() => gov.districts());
  const save = async (v: FormValues) => {
    const t = await call<Trip>("trips", "POST", v);
    dialog({ icon: "success", title: "Incident created", text: <>Case <b>{caseCode(t)}</b> has been sent to the 108 control room, which assigns the ambulance.</>, confirm: "View incident", cancel: "Close", run: () => router.push(tripHref(t)) });
  };
  return <Loaded q={q}>{(all) => {
    const districts = isAdmin ? all : all.filter((d) => d.id === me?.district_id);
    if (!me) return null;
    if (!districts.length) return <Callout tone="amber" icon="warning">No district is available for your account, so an incident cannot be created. Ask an administrator to set up districts.</Callout>;
    return <GovForm submit="Create Incident" onSave={save} sections={[
      { title: "Incident", icon: "emergency", fields: [
        { n: "emergency_type", l: "Emergency type", t: "select", req: true, o: opts(["medical", "accident", "cardiac", "stroke", "maternity", "trauma", "burn", "poisoning", "breathing_difficulty", "other"]) },
        { n: "priority", l: "Priority", t: "select", req: true, o: opts(["critical", "high", "medium", "low"]) },
        { n: "num_patients", l: "Number of patients", t: "number", min: 1, max: 500, def: 1 },
        { n: "ambulance_type", l: "Ambulance needed", t: "select", o: [["BLS", "Basic life support (BLS)"], ["ALS", "Advanced life support (ALS)"]] },
        { n: "patient_summary", l: "Description", t: "textarea", ph: "Patient condition and anything the crew should know" }] },
      { title: "Location", icon: "location", fields: [
        { n: "pickup_location", l: "Pickup address", req: true, wide: true, ph: "Address and nearby landmark" },
        { n: "district_id", l: "District", t: "select", req: true, def: districts.length === 1 ? districts[0].id : undefined, o: districts.map((d) => [d.id, d.data.name ?? d.id]) },
        { n: "pickup_lat", l: "Latitude", t: "number", min: -90, max: 90, step: "any", help: "Optional. Needed to show the incident on the map." },
        { n: "pickup_lng", l: "Longitude", t: "number", min: -180, max: 180, step: "any" }] },
      { title: "Patient", icon: "patient", fields: [{ n: "patient_name", l: "Patient name" }, { n: "patient_phone", l: "Contact number", t: "tel", ph: "+91" }] },
    ]} />;
  }}</Loaded>;
}

export function Alerts() {
  const { alerts, alertsError } = useSession();
  const notices = useLoad(() => gov.notices(), "", 60);
  const n = (t: string) => alerts?.filter((a) => a.tone === t).length ?? 0;
  return (
    <>
      {alerts && <Stats items={[["warning", n("red"), "Urgent Incidents", "red"], ["hospital", n("amber"), "Low ICU Availability", "amber"], ["records", n("blue"), "Approval Queues", "blue"]]} />}
      <Card title="Needs Attention" icon="warning">{alerts ? <AttentionList items={alerts} /> : alertsError ? <Callout tone="red" icon="warning">{alertsError}</Callout> : <p className="muted">Loading…</p>}</Card>
      <Card title="Messages" icon="notifications" className="mt"><Loaded q={notices}>{(rows) => rows.length
        ? <ul className="g-alerts">{[...rows].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((r) => <li key={r.id} className="tone-teal"><Icon name="notifications" size={18} /><span>{text(r.data.title)}{r.data.body && <small>{r.data.body}</small>}</span><time>{when(r.created_at)}</time></li>)}</ul>
        : <Empty icon="notifications">No messages.</Empty>}</Loaded></Card>
    </>
  );
}

export function Search() {
  const term = (useSearchParams().get("q") ?? "").trim(); const k = term.toLowerCase();
  const q = useLoad(async () => { const [t, h] = await Promise.all([loadTrips(), gov.hospitals()]); return { ...t, hospitals: h }; });
  if (!k) return <Card><Empty icon="location">Type a case ID, hospital name or vehicle number in the search box at the top.</Empty></Card>;
  const has = (v: object) => Object.values(v).some((x) => String(x).toLowerCase().includes(k));
  return <Loaded q={q}>{({ trips, cols, fleet, hospitals }) => {
    const t = trips.filter((x) => has({ ...x.data, id: x.id })), h = hospitals.filter((x) => has({ ...x.data, id: x.id })), a = fleet.filter((x) => has({ ...x.data, id: x.id }));
    if (!t.length && !h.length && !a.length) return <Card><Empty>Nothing matches “{term}”.</Empty></Card>;
    return (
      <div className="col" style={{ gap: "var(--gap)" }}>
        {t.length > 0 && <Records title="Incidents" icon="emergency" name="Incidents" rows={t} cols={cols} href={tripHref} />}
        {h.length > 0 && <Records title="Hospitals" icon="hospital" name="Hospitals" rows={h} cols={[{ h: "Hospital", f: (x) => text(x.data.name) }, { h: "City", f: (x) => text(x.data.city) }, statusCol((x: Hospital) => label(x.status))]} href={(x) => `/hospital-details?id=${seg(x.id)}`} />}
        {a.length > 0 && <Records title="Ambulances" icon="ambulance" name="Ambulances" rows={a} cols={[{ h: "Vehicle", f: (x) => text(x.data.registration_no) }, { h: "Type", f: (x) => text(x.data.vehicle_type) }, statusCol((x: Ambulance) => label(x.status))]} href={(x) => `/ambulance-tracking?id=${seg(x.id)}`} />}
      </div>
    );
  }}</Loaded>;
}
