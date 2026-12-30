"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, Status } from "../ui";
import { Details, GovForm, Loaded, NeedId, Records, Stats, statusCol, useId, type Col, type FormValues } from "../gov-bits";
import { useDialog } from "../gov-popups";
import { GovMap } from "../gov-map";
import { loadTrips, tripHref } from "./operations";
import { call, caseCode, gov, isOpen, label, mapPoints, names, seg, shortId, soft, staffName, text, useLoad, when, type Ambulance, type Attendance, type HealthCheck, type Trip } from "@/lib/gov-data";

export const ambulanceHref = (a: { id: string }) => `/ambulance-tracking?id=${seg(a.id)}`;
export const driverHref = (id: string) => `/driver-details?id=${seg(id)}`;

/* ---------- vehicles ---------- */
const loadFleet = async () => {
  const [rows, hospitals, districts, staff] = await Promise.all([gov.fleet(), soft(gov.hospitals()), soft(gov.districts()), soft(gov.staff())]);
  return { rows, hospital: names(hospitals, (d) => d.name), district: names(districts, (d) => d.name), person: names(staff, staffName) };
};
const fleetCols = ({ hospital, district, person }: Awaited<ReturnType<typeof loadFleet>>): Col<Ambulance>[] => [
  { h: "Vehicle No.", f: (a) => text(a.data.registration_no) }, { h: "Type", f: (a) => text(a.data.vehicle_type), filter: true }, { h: "Operator", f: (a) => text(a.data.service_operator), filter: true },
  { h: "District", f: (a) => district(a.data.operating_district_id), filter: true }, { h: "Base Hospital", f: (a) => hospital(a.data.assigned_hospital_id) }, { h: "Driver", f: (a) => person(a.data.driver_id) },
  { h: "Fuel", f: (a) => a.data.fuel_percent != null ? `${a.data.fuel_percent}%` : "—" }, statusCol((a) => label(a.status)),
];
function FleetStats({ rows }: { rows: Ambulance[] }) {
  const n = (s: string) => rows.filter((a) => a.status === s).length;
  return <Stats items={[["ambulance", rows.length, "Total Ambulances", "teal"], ["success", n("available"), "Available", "green"], ["gps", n("on_trip"), "On Trip", "blue"], ["cancel", n("offline"), "Offline", "amber"]]} />;
}

export function Ambulances() {
  const q = useLoad(loadFleet);
  return <Loaded q={q}>{(d) => <><FleetStats rows={d.rows} /><Records name="Ambulances" rows={d.rows} cols={fleetCols(d)} href={ambulanceHref} /></>}</Loaded>;
}
export function FleetMap() {
  const q = useLoad(async () => { const [d, trips] = await Promise.all([loadFleet(), gov.incidents()]); return { d, points: (await mapPoints(trips, d.rows)).filter((p) => p.kind === "ambulance") }; }, "", 30);
  return <Loaded q={q}>{({ d, points }) => (
    <>
      <FleetStats rows={d.rows} />
      <Card title="Vehicle Positions" icon="location"><GovMap fleetOnly height={380} points={points} /></Card>
      <div className="mt"><Records title="Fleet" icon="ambulance" name="Ambulance fleet" rows={d.rows} cols={fleetCols(d)} href={ambulanceHref} /></div>
    </>
  )}</Loaded>;
}

export function AmbulanceTracking() { const id = useId(); return id ? <AmbulanceView id={id} /> : <NeedId list="/ambulances" what="an ambulance" />; }
function AmbulanceView({ id }: { id: string }) {
  const q = useLoad(async () => {
    const [a, f, trips, checks] = await Promise.all([gov.ambulance(id), loadFleet(), gov.incidents(), gov.healthChecks(id)]);
    const trip = trips.find((t) => t.data.vehicle_id === id && isOpen(t));
    const gps = trip ? await gov.telemetry(trip.id).catch(() => null) : null;
    return { a, f, trip, gps, checks, points: await mapPoints(trip ? [trip] : [], [a]) };
  }, id, 20);
  return <Loaded q={q}>{({ a, f, trip, gps, checks, points }) => (
    <>
      <div className="grid g2">
        <Details title="Vehicle" icon="ambulance" items={[["Vehicle number", text(a.data.registration_no)], ["AAMBU code", text(a.data.unique_vehicle_code)], ["Type", text(a.data.vehicle_type)], ["Operator", text(a.data.service_operator)], ["District", f.district(a.data.operating_district_id)], ["Base hospital", f.hospital(a.data.assigned_hospital_id)], ["Driver", a.data.driver_id ? <Link key="d" className="link" href={driverHref(a.data.driver_id)}>{f.person(a.data.driver_id)}</Link> : "—"]]} />
        <Details title="Current Status" icon="gps" items={[["Status", <Status key="s" v={label(a.status)} />], ["Current incident", trip ? <Link key="t" className="link" href={tripHref(trip)}>{caseCode(trip)}</Link> : "None"], ["Speed", gps?.data.speed_kmh != null ? `${gps.data.speed_kmh} km/h` : "Not reported"], ["Fuel", a.data.fuel_percent != null ? `${a.data.fuel_percent}%` : "Not reported"], ["Last updated", when(gps?.created_at ?? a.updated_at)]]} />
      </div>
      <Card title="Position" icon="location" className="mt"><GovMap fleetOnly height={300} points={points} /></Card>
      <div className="mt"><Records title="Health Checks" icon="success" name="Health checks" rows={checks} cols={[{ h: "Date", f: (c) => when(c.data.inspection_date, true) }, { h: "Inspected By", f: (c) => text(c.data.inspected_by) }, { h: "Faults", f: (c) => text(c.data.faults_or_work_required) }, statusCol((c: HealthCheck) => label(c.data.result), "Result")]} /></div>
    </>
  )}</Loaded>;
}

export function AddAmbulance() {
  const router = useRouter(); const dialog = useDialog();
  const q = useLoad(async () => { const [districts, hospitals] = await Promise.all([gov.districts(), gov.hospitals()]); return { districts, hospitals }; });
  const save = async (v: FormValues) => {
    const a = await call<Ambulance>("ambulances", "POST", { ...v, status: "offline" });
    dialog({ icon: "success", title: "Ambulance registered", text: <><b>{a.data.registration_no}</b> has been added to the fleet as offline.</>, confirm: "View ambulance", cancel: "Close", run: () => router.push(ambulanceHref(a)) });
  };
  return <Loaded q={q}>{({ districts, hospitals }) => <GovForm submit="Register Ambulance" onSave={save} sections={[
    { title: "Vehicle", icon: "ambulance", fields: [
      { n: "registration_no", l: "Vehicle number", req: true, ph: "WB 00 XX 0000" },
      { n: "vehicle_type", l: "Type", t: "select", req: true, o: [["BLS", "Basic life support (BLS)"], ["ALS", "Advanced life support (ALS)"], ["ICU", "Mobile ICU"], ["Neonatal", "Neonatal"]] },
      { n: "unique_vehicle_code", l: "AAMBU vehicle code" }, { n: "service_operator", l: "Operator" }] },
    { title: "Deployment", icon: "location", fields: [
      { n: "operating_district_id", l: "District", t: "select", req: true, o: districts.map((d) => [d.id, d.data.name ?? d.id]) },
      { n: "assigned_hospital_id", l: "Base hospital", t: "select", o: hospitals.map((h) => [h.id, h.data.name ?? h.id]) }] },
  ]} />}</Loaded>;
}

/* ---------- drivers ----------
   Combine registered accounts with vehicle and trip references.
   Attendance is read per driver because attendance records do not name the driver. */
type Driver = { id: string; name: string; mobile?: string; email?: string; vehicles: Ambulance[]; trips: Trip[]; shifts: Attendance[]; onDuty: boolean; hours: number };
const worked = ({ data: d }: Attendance) => d.hours_worked ?? (d.checked_in_at && d.checked_out_at ? Math.max(0, (Date.parse(d.checked_out_at) - Date.parse(d.checked_in_at)) / 36e5) : 0);
const isOn = ({ data: d }: Attendance) => !!d.checked_in_at && !d.checked_out_at;
const hrs = (n: number) => n ? `${Math.round(n * 10) / 10} h` : "—";
const vehiclesOf = (d: Driver) => d.vehicles.map((a) => a.data.registration_no ?? a.id).join(", ") || "—";
const duty = (d: Driver) => d.onDuty ? "On Duty" : "Off Duty";
const completed = (d: Driver) => d.trips.filter((t) => t.status === "completed").length;

async function loadDrivers(only?: string) {
  const [fleet, trips, staff, accounts] = await Promise.all([gov.fleet(), gov.incidents(), soft(gov.staff()), gov.driverOverview()]);
  const registered = new Map<string, typeof accounts[number]["data"]>();
  for (const {data} of accounts) {
    if (typeof data.driver_id === "string" && !registered.has(data.driver_id)) registered.set(data.driver_id, data);
  }
  const ids = only ? [only] : [...new Set([...registered.keys(), ...fleet.map((a) => a.data.driver_id), ...trips.map((t) => t.data.driver_id), ...staff.filter((s) => s.data.role?.toLowerCase() === "driver").map((s) => s.id)].filter((x): x is string => !!x))];
  const drivers = await Promise.all(ids.map(async (id): Promise<Driver> => {
    const shifts = (await soft(gov.driverAttendance(id))).sort((a, b) => b.created_at.localeCompare(a.created_at));
    const p = staff.find((s) => s.id === id)?.data;
    const account = registered.get(id);
    return { id, name: String(account?.full_name || account?.username || "") || (p && staffName(p)) || `Driver ${shortId(id)}`, mobile: p?.mobile, email: p?.email, vehicles: fleet.filter((a) => a.data.driver_id === id), trips: trips.filter((t) => t.data.driver_id === id), shifts, onDuty: shifts.some(isOn), hours: shifts.reduce((a, s) => a + worked(s), 0) };
  }));
  return { drivers, reg: names(fleet, (d) => d.registration_no) };
}

export function DriverOverview() {
  const q = useLoad(() => loadDrivers(), "", 60);
  return <Loaded q={q}>{({ drivers }) => {
    const on = drivers.filter((d) => d.onDuty).length;
    return (
      <>
        <Stats items={[["care_team", drivers.length, "Total Drivers", "teal"], ["success", on, "On Duty", "green"], ["gps", drivers.filter((d) => d.trips.some(isOpen)).length, "On an Open Trip", "blue"], ["trip_history", drivers.length - on, "Off Duty", "amber"]]} />
        <Records name="Drivers" rows={drivers} href={(d) => driverHref(d.id)} cols={[{ h: "Name", f: (d) => d.name }, { h: "Mobile", f: (d) => text(d.mobile) }, { h: "Ambulance", f: vehiclesOf }, { h: "Trips", f: (d) => String(d.trips.length) }, statusCol(duty, "Duty")]} />
      </>
    );
  }}</Loaded>;
}
const shiftCols = (reg: (id?: string) => string): Col<Attendance>[] => [
  { h: "Date", f: (s) => when(s.data.shift_date ?? s.data.checked_in_at, true) }, { h: "Shift", f: (s) => label(s.data.shift_name), filter: true }, { h: "Ambulance", f: (s) => reg(s.data.vehicle_id) },
  { h: "Check-in", f: (s) => when(s.data.checked_in_at) }, { h: "Check-out", f: (s) => when(s.data.checked_out_at) }, { h: "Hours", f: (s) => hrs(worked(s)) },
  statusCol((s) => isOn(s) ? "On Duty" : s.data.checked_out_at ? "Completed" : label(s.data.attendance_status)),
];
export function DriverAttendance() {
  const q = useLoad(async () => {
    const [rows, { drivers, reg }] = await Promise.all([gov.attendance(), loadDrivers()]);
    return { rows, reg, who: new Map(drivers.flatMap((d) => d.shifts.map((s) => [s.id, d.name] as const))) };
  }, "", 60);
  return <Loaded q={q}>{({ rows, reg, who }) => (
    <>
      <Stats items={[["records", rows.length, "Attendance Records", "teal"], ["success", rows.filter(isOn).length, "Checked In Now", "green"], ["trip_history", rows.filter((s) => s.data.checked_out_at).length, "Completed Shifts", "blue"]]} />
      <Records name="Driver attendance" rows={rows} cols={[{ h: "Driver", f: (s) => text(who.get(s.id)) }, ...shiftCols(reg)]} />
    </>
  )}</Loaded>;
}
export function DriverPerformance() {
  const q = useLoad(() => loadDrivers());
  return <Loaded q={q}>{({ drivers }) => {
    const sum = (f: (d: Driver) => number) => drivers.reduce((a, d) => a + f(d), 0);
    return (
      <>
        <Stats items={[["care_team", drivers.length, "Drivers", "teal"], ["ambulance", sum((d) => d.trips.length), "Trips Assigned", "blue"], ["success", sum(completed), "Trips Completed", "green"], ["trip_history", hrs(sum((d) => d.hours)), "Duty Hours Recorded", "amber"]]} />
        <Records name="Driver performance" rows={[...drivers].sort((a, b) => completed(b) - completed(a))} href={(d) => driverHref(d.id)} cols={[
          { h: "Name", f: (d) => d.name }, { h: "Ambulance", f: vehiclesOf }, { h: "Trips Assigned", f: (d) => String(d.trips.length) }, { h: "Completed", f: (d) => String(completed(d)) },
          { h: "Cancelled", f: (d) => String(d.trips.filter((t) => t.status === "cancelled").length) }, { h: "Shifts", f: (d) => String(d.shifts.length) }, { h: "Hours", f: (d) => hrs(d.hours) }]} />
      </>
    );
  }}</Loaded>;
}
export function DriverDetails() { const id = useId(); return id ? <DriverView id={id} /> : <NeedId list="/driver-overview" what="a driver" />; }
function DriverView({ id }: { id: string }) {
  const q = useLoad(async () => { const [{ drivers, reg }, t] = await Promise.all([loadDrivers(id), loadTrips()]); return { d: drivers[0], reg, cols: t.cols }; }, id, 60);
  return <Loaded q={q}>{({ d, reg, cols }) => (
    <>
      <div className="grid g2">
        <Details title="Profile" icon="patient" items={[["Name", d.name], ["Driver ID", shortId(d.id)], ["Mobile", text(d.mobile)], ["Email", text(d.email)]]} />
        <Details title="Assignment" icon="ambulance" items={[["Duty", <Status key="s" v={duty(d)} />], ["Ambulance", vehiclesOf(d)], ["Trips assigned", d.trips.length], ["Trips completed", completed(d)], ["Duty hours recorded", hrs(d.hours)]]} />
      </div>
      <div className="mt"><Records title="Trips" icon="emergency" name="Driver trips" rows={d.trips} cols={cols} href={tripHref} /></div>
      <div className="mt"><Records title="Attendance" icon="meetings" name="Attendance" rows={d.shifts} cols={shiftCols(reg)} /></div>
    </>
  )}</Loaded>;
}
