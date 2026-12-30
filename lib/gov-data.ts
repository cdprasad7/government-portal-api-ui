"use client";
import {sessionFetch} from "./session";
/* Every figure and row in the portal comes from here: the AAMBU API through /api/bridge. */
import { useCallback, useEffect, useRef, useState } from "react";

export type Rec<T = Record<string, unknown>> = { id: string; status: string | null; data: T; created_at: string; updated_at: string };
export type Trip = Rec<{ case_code?: string; emergency_type?: string; priority?: string; num_patients?: number; patient_summary?: string; patient_name?: string; patient_phone?: string; pickup_location?: string; pickup_lat?: number; pickup_lng?: number; district_id?: string; vehicle_id?: string; driver_id?: string; hospital_id?: string; ambulance_type?: string }>;
export type Hospital = Rec<Partial<Record<"name" | "hospital_code" | "hospital_license_no" | "district_id" | "contact_number" | "facility_type" | "address" | "city" | "state" | "pin_code" | "hospital_email" | "emergency_contact" | "website" | "issuing_authority" | "license_valid_from" | "license_valid_to" | "operating_hours" | "license_document_url" | "administrator_id", string>> & Partial<Record<"total_beds" | "available_beds" | "icu_total" | "icu_available" | "er_beds" | "general_beds" | "private_beds" | "ot_beds" | "ventilators_available" | "ambulance_availability", number>> & { emergency_department_active?: boolean }>;
export type Ambulance = Rec<{ registration_no?: string; unique_vehicle_code?: string; vehicle_type?: string; service_operator?: string; operating_district_id?: string; driver_id?: string; assigned_hospital_id?: string; fuel_percent?: number; last_lat?: string; last_lng?: string }>;
export type Bed = Rec<{ department_name?: string; bed_number?: string; bed_type?: string }>;
export type Attendance = Rec<{ shift_date?: string; shift_name?: string; attendance_status?: string; hours_worked?: number; vehicle_id?: string; checked_in_at?: string; checked_out_at?: string }>;
export type Application = Rec<Record<string, string | number | undefined>>;
export type Staff = Rec<{ full_name?: string; username?: string; email?: string; mobile?: string; role?: string; department_name?: string; designation?: string; employee_id?: string; district_id?: string; active?: boolean }>;
export type District = Rec<{ name?: string; state_name?: string; zone?: string }>;
export type Report = Rec<{ report_type?: string; start_at?: string; end_at?: string; district_id?: string; output_format?: string; notes?: string }>;
export type Role = Rec<{ role_name?: string; permissions_json?: unknown }>;
export type Config = Rec<{ config_key?: string; config_type?: string; config_json?: unknown }>;
export type Notice = Rec<{ title?: string; body?: string; read_at?: string }>;
export type Log = { id: string; actor_id?: string | null; action?: string; kind?: string; record_id?: string; outcome?: string; at?: string };
export type Telemetry = Rec<{ latitude?: number; longitude?: number; speed_kmh?: number; eta_mins?: number; recorded_at?: string }>;
export type HealthCheck = Rec<{ inspection_date?: string; inspected_by?: string; result?: string; faults_or_work_required?: string }>;
export type Me = { id: string; username: string; role: string; district_id?: string | null; full_name?: string; email?: string; mobile?: string };

/* ---------- requests ---------- */
export const cookie = (name: string) => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
function message(body: unknown, status: number) {
  const b = (body ?? {}) as { detail?: unknown; error?: unknown };
  if (Array.isArray(b.detail)) return b.detail.map((d) => [d?.loc?.at?.(-1), d?.msg].filter(Boolean).join(": ")).join("; ");
  if (status === 403 && b.detail === "Insufficient role") return "Your account does not have access to this information.";
  return String(b.detail ?? b.error ?? `Request failed (${status})`);
}
export async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const r = await sessionFetch(`/api/bridge/${path}`, { method, cache: "no-store", headers: { ...(body ? { "content-type": "application/json" } : {}), ...(method !== "GET" ? { "x-csrf-token": cookie("aambu-gov-csrf") } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { window.location.assign("/login"); throw new Error("Your session has expired. Please sign in again."); }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(message(data, r.status));
  return data as T;
}
export const seg = encodeURIComponent;
const list = async <T,>(path: string): Promise<T[]> => { const d = await call<T[] | { items?: T[] } | null>(path); return Array.isArray(d) ? d : d?.items ?? []; };

export const gov = {
  incidents: () => list<Trip>("government/incidents"),
  incident: (id: string) => call<Trip>(`trips/${seg(id)}`),
  telemetry: (id: string) => call<Telemetry | null>(`trips/${seg(id)}/telemetry/latest`),
  fleet: () => list<Ambulance>("government/fleet-map"),
  ambulance: (id: string) => call<Ambulance>(`ambulances/${seg(id)}`),
  healthChecks: (id: string) => list<HealthCheck>(`ambulances/${seg(id)}/health-checks`),
  beds: () => list<Bed>("government/hospital-capacity"),
  attendance: () => list<Attendance>("government/driver-performance"),
  driverAttendance: (id: string) => list<Attendance>(`drivers/${seg(id)}/attendance`),
  hospitals: () => list<Hospital>("hospitals"),
  hospital: (id: string) => call<Hospital>(`hospitals/${seg(id)}`),
  hospitalBeds: (id: string) => list<Bed>(`hospitals/${seg(id)}/beds`),
  hospitalApps: () => list<Hospital>("hospitals/applications"),
  hospitalApp: (id: string) => call<Hospital>(`hospitals/applications/${seg(id)}`),
  ambulanceApps: () => list<Application>("onboarding/ambulance-applications"),
  ambulanceApp: (id: string) => call<Application>(`onboarding/ambulance-applications/${seg(id)}`),
  driverOverview: () => list<Application>("onboarding/driver-applications?overview=true"),
  driverApps: () => list<Application>("onboarding/driver-applications"),
  driverApp: (id: string) => call<Application>(`onboarding/driver-applications/${seg(id)}`),
  staff: () => list<Staff>("government/staff"),
  districts: () => list<District>("districts"),
  reports: () => list<Report>("government/reports"),
  report: (id: string) => call<Report>(`government/reports/${seg(id)}`),
  roles: () => list<Role>("roles"),
  config: () => list<Config>("system-config"),
  notices: () => list<Notice>("notifications"),
  auditLogs: () => list<Log>("government/audit-logs"),
  accessLogs: () => list<Log>("government/access-logs"),
  me: () => call<Me>("me"),
};

/** For lists that only supply names: without them the screen falls back to IDs. */
export const soft = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[]);

/** Loads once, again when `key` changes, and every `every` seconds while the tab is visible. */
export function useLoad<T>(loader: () => Promise<T>, key = "", every = 0) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const fn = useRef(loader); fn.current = loader;
  const turn = useRef(0);
  const reload = useCallback(async () => {
    const mine = ++turn.current;
    try { const d = await fn.current(); if (mine === turn.current) { setData(d); setError(""); } }
    catch (e) { if (mine === turn.current) setError(e instanceof Error ? e.message : "Could not load data"); }
  }, []);
  useEffect(() => {
    setData(null); setError(""); reload();
    const t = every ? setInterval(() => { if (!document.hidden) reload(); }, every * 1000) : undefined;
    return () => { clearInterval(t); turn.current++; };
  }, [key, every, reload]);
  return { data, error, reload };
}

/* ---------- formatting and shared rules ---------- */
const ROLE_NAMES: Record<string, string> = { government_admin: "Government Admin", government_officer: "Government Officer", operator_108: "108 Operator", supervisor_108: "108 Supervisor" };
export const label = (v?: unknown) => v == null || v === "" ? "—" : ROLE_NAMES[String(v)] ?? String(v).replace(/_/g, " ").replace(/\b[a-z]/g, (c) => c.toUpperCase());
export const text = (v?: unknown) => v == null || v === "" ? "—" : String(v);
export function when(iso?: string | null, dateOnly = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("en-IN", dateOnly ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" });
}
/** Local calendar day as YYYY-MM-DD. */
export const day = (v: string | Date) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const isOpen = (t: Trip) => !["completed", "cancelled"].includes(t.status ?? "");
export const isApproved = (r: Rec<unknown>) => r.status === "approved";
export const isPending = (r: Rec<unknown>) => !["approved", "rejected", "query"].includes(r.status ?? "");
export const names = <T,>(rows: Rec<T>[], get: (d: T) => string | undefined) => { const m = new Map(rows.map((r) => [r.id, get(r.data) || shortId(r.id)])); return (id?: string | null) => (id ? m.get(id) ?? shortId(id) : "—"); };
export const staffName = (d: Staff["data"]) => d.full_name || d.username;
export const count = <T,>(rows: T[], get: (r: T) => string) => { const m = new Map<string, number>(); rows.forEach((r) => m.set(get(r), (m.get(get(r)) ?? 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };

export const icuLow = (h: Hospital) => !!h.data.icu_total && h.data.icu_available != null && h.data.icu_available / h.data.icu_total < 0.2;
export const shortId = (id?: string | null) => !id ? "—" : id.length > 20 ? id.slice(0, 8) : id;
export const caseCode = (t: Trip) => t.data.case_code ?? shortId(t.id);

/** Bed totals from the figures hospitals report. A percentage only uses hospitals that report both numbers. */
export function capacity(rows: Hospital[], kind: "beds" | "icu") {
  const [free, total] = kind === "beds" ? (["available_beds", "total_beds"] as const) : (["icu_available", "icu_total"] as const);
  const full = rows.filter((h) => h.data[free] != null && h.data[total]);
  const sum = (hs: Hospital[], f: typeof free | typeof total) => hs.reduce((a, h) => a + Number(h.data[f] ?? 0), 0);
  const of = sum(full, total);
  return { free: sum(rows, free), of, freeOf: sum(full, free), pct: of ? Math.round((sum(full, free) / of) * 100) : null, reporting: rows.filter((h) => h.data[free] != null).length };
}

/** Position of each vehicle: live GPS from its open trip, otherwise the last position on its record. */
export type Point = { lat: number; lng: number; kind: "incident" | "ambulance"; text: string };
export async function mapPoints(trips: Trip[], fleet: Ambulance[]): Promise<Point[]> {
  const open = trips.filter(isOpen);
  const live = await Promise.all(open.filter((t) => t.data.vehicle_id).slice(0, 25).map((t) => gov.telemetry(t.id).then((x) => [t, x] as const).catch(() => [t, null] as const)));
  const points: Point[] = []; const seen = new Set<string>();
  const add = (lat: unknown, lng: unknown, kind: Point["kind"], txt: string) => {
    if (lat == null || lng == null || lat === "" || lng === "" || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
    if (!String(lat).trim() || !String(lng).trim() || Math.abs(Number(lat))>90 || Math.abs(Number(lng))>180 || (!Number(lat) && !Number(lng))) return false;
    points.push({ lat: Number(lat), lng: Number(lng), kind, text: txt }); return true;
  };
  open.forEach((t) => add(t.data.pickup_lat, t.data.pickup_lng, "incident", `${caseCode(t)} · ${label(t.data.emergency_type)} · ${label(t.status)}`));
  const reg = names(fleet, (d) => d.registration_no);
  live.forEach(([t, x]) => { if (add(x?.data.latitude, x?.data.longitude, "ambulance", `${reg(t.data.vehicle_id)} · ${label(t.status)}`)) seen.add(t.data.vehicle_id!); });
  fleet.filter((a) => !seen.has(a.id)).forEach((a) => add(a.data.last_lat, a.data.last_lng, "ambulance", `${a.data.registration_no ?? a.id} · ${label(a.status)}`));
  return points;
}

/** Things that need someone to act, worked out from current records. */
export type Attention = { tone: "red" | "amber" | "blue"; text: string; href: string; at?: string };
export async function attention(): Promise<Attention[]> {
  const [trips, hospitals, hApps, aApps, dApps] = await Promise.all([gov.incidents(), gov.hospitals(), gov.hospitalApps(), gov.ambulanceApps(), gov.driverApps()]);
  const items: Attention[] = [];
  trips.forEach((t) => {
    const href = `/incident-details?id=${seg(t.id)}`; const code = caseCode(t);
    if (t.status === "escalated") items.push({ tone: "red", text: `${code} has been escalated`, href, at: t.updated_at });
    else if (["requested", "searching"].includes(t.status ?? "")) items.push({ tone: "red", text: `${code} is waiting for an ambulance`, href, at: t.created_at });
  });
  hospitals.filter(isApproved).forEach((h) => {
    const { icu_total: total, icu_available: free } = h.data;
    if (icuLow(h)) items.push({ tone: "amber", text: `${h.data.name ?? h.id}: ${free} of ${total} ICU beds available`, href: `/hospital-details?id=${seg(h.id)}`, at: h.updated_at });
  });
  ([[hApps, "hospital", "/hospital-approvals"], [aApps, "ambulance", "/ambulance-approvals"], [dApps, "driver", "/driver-approvals"]] as const).forEach(([rows, kind, href]) => {
    const n = (rows as Rec<unknown>[]).filter(isPending).length;
    if (n) items.push({ tone: "blue", text: `${n} ${kind} application${n > 1 ? "s" : ""} waiting for review`, href });
  });
  return items;
}
