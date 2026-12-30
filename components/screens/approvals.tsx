"use client";
import { useState } from "react";
import { Btn, Card, Status, TextArea } from "../ui";
import { Details, FileLink, Loaded, NeedId, Records, Stats, statusCol, useId, type Col } from "../gov-bits";
import { useDialog } from "../gov-popups";
import { useSession } from "../gov-session";
import { HospitalInfo, HospitalLicence } from "./hospitals";
import { call, gov, isPending, label, names, seg, soft, text, useLoad, when, type Rec } from "@/lib/gov-data";

const districtNames = () => soft(gov.districts()).then((d) => names(d, (x) => x.name));

/* ---------- queues ---------- */
function Queue<T extends Rec<unknown>>({ rows, cols, name, href }: { rows: T[]; cols: Col<T>[]; name: string; href: string }) {
  const n = (s: string) => rows.filter((r) => r.status === s).length;
  return (
    <>
      <Stats items={[["trip_history", rows.filter(isPending).length, "Waiting for Review", "amber"], ["records", n("query"), "Query Sent", "blue"], ["success", n("approved"), "Approved", "green"], ["cancel", n("rejected"), "Rejected", "red"]]} />
      <Records name={name} rows={rows} cols={[...cols, { h: "Received", f: (r) => when(r.created_at) }, statusCol((r: T) => label(r.status))]} href={(r) => `${href}?id=${seg(r.id)}`} />
    </>
  );
}
export function HospitalApprovals() {
  const q = useLoad(async () => { const [rows, district] = await Promise.all([gov.hospitalApps(), districtNames()]); return { rows, district }; }, "", 20);
  return <Loaded q={q}>{({ rows, district }) => <Queue rows={rows} name="Hospital applications" href="/hospital-registration" cols={[
    { h: "Hospital", f: (h) => text(h.data.name) }, { h: "City", f: (h) => text(h.data.city) }, { h: "District", f: (h) => district(h.data.district_id), filter: true },
    { h: "Licence No.", f: (h) => text(h.data.hospital_license_no) }, { h: "Beds", f: (h) => text(h.data.total_beds) }]} />}</Loaded>;
}
export function AmbulanceApprovals() {
  const q = useLoad(async () => { const [rows, district] = await Promise.all([gov.ambulanceApps(), districtNames()]); return { rows, district }; });
  return <Loaded q={q}>{({ rows, district }) => <Queue rows={rows} name="Ambulance applications" href="/ambulance-registration" cols={[
    { h: "Vehicle No.", f: (a) => text(a.data.registration_no) }, { h: "Type", f: (a) => text(a.data.vehicle_type), filter: true }, { h: "Owner", f: (a) => text(a.data.owner_name) },
    { h: "District", f: (a) => district(a.data.operating_district_id as string), filter: true }]} />}</Loaded>;
}
export function DriverApprovals() {
  const q = useLoad(() => gov.driverApps());
  return <Loaded q={q}>{(rows) => <Queue rows={rows} name="Driver applications" href="/driver-registration" cols={[
    { h: "Name", f: (a) => text(a.data.full_name) }, { h: "Mobile", f: (a) => text(a.data.mobile) }, { h: "Licence No.", f: (a) => text(a.data.licence_number) }, { h: "Experience", f: (a) => text(a.data.driving_experience) }]} />}</Loaded>;
}

/* ---------- one application ---------- */
function Review({ path, field, notes, revision, status, what, done }: { path: string; field: string; notes?: boolean; revision?: string; status: string | null; what: string; done: () => Promise<void> }) {
  const { isAdmin } = useSession(); const dialog = useDialog(); const [note, setNote] = useState("");
  const ask = (value: "approved" | "rejected" | "query", title: string, effect: string, confirm: string) => dialog({
    icon: value === "approved" ? "success" : value === "rejected" ? "cancel" : "records", tone: value === "approved" ? "green" : value === "rejected" ? "red" : "blue",
    title, text: `${what} ${effect}`, confirm, cancel: "Cancel",
    run: async () => { await call(`${path}/review`, "POST", { [field]: value, ...(field === "approval_status"
      ? { reason: note.trim(), expected_updated_at: revision }
      : notes && note.trim() ? { query_box_notes: note.trim() } : {}) }); setNote(""); await done(); },
  });
  return (
    <Card title="Decision" icon="security" className="mt">
      {status === "approved" || status === "rejected" ? <p>This application has been <b>{status}</b>.</p>
        : !isAdmin ? <p className="muted">Only a government administrator can decide this application.</p>
        : <>
          {notes && <TextArea label="Notes for the applicant" value={note} maxLength={field === "approval_status" ? 1500 : 4000} onChange={(e) => setNote(e.target.value)} placeholder={field === "approval_status" ? "Enter a reason to send a query" : "Explain a query or a rejection"} />}
          <div className="g-formbar">
            <Btn variant="outline" disabled={field === "approval_status" && !note.trim()} onClick={() => ask("query", "Send a query?", "will be marked as needing more information.", "Send query")}>Send query</Btn>
            <Btn variant="outline-red" onClick={() => ask("rejected", "Reject application?", "will not join the network.", "Reject")}>Reject</Btn>
            <Btn variant="danger" icon="success" onClick={() => ask("approved", "Approve application?", "will join the network.", "Approve")}>Approve</Btn>
          </div>
        </>}
    </Card>
  );
}

export function HospitalRegistration() {
  const id = useId();
  return id ? <HospitalApp id={id} /> : <NeedId list="/hospital-approvals" what="an application" />;
}
function HospitalApp({ id }: { id: string }) {
  const q = useLoad(async () => { const [h, district] = await Promise.all([gov.hospitalApp(id), districtNames()]); return { h, district }; }, id);
  return <Loaded q={q}>{({ h, district }) => (
    <>
      <div className="grid g2">
        <HospitalInfo h={h} district={district} /><HospitalLicence h={h} />
        <Details title="Beds Applied For" icon="beds" items={[["Total beds", text(h.data.total_beds)], ["ICU beds", text(h.data.icu_total)], ["General beds", text(h.data.general_beds)], ["Received", when(h.created_at)], ["Last updated", when(h.updated_at)]]} />
      </div>
      <Review path={`hospitals/applications/${seg(id)}`} field="approval_status" notes revision={h.updated_at} status={h.status} what={h.data.name ?? "This hospital"} done={q.reload} />
    </>
  )}</Loaded>;
}

const FILES: Record<"ambulance" | "driver", [string, string][]> = {
  ambulance: [["RC, insurance and permit", "rc_insurance_permit_url"], ["Fitness certificate", "fitness_cert_url"], ["Pollution certificate", "puc_cert_url"], ["Equipment certificate", "equipment_cert_url"], ["Proof of ownership", "ownership_proof_url"], ["Video", "video_url"]],
  driver: [["Fitness certificate", "fitness_cert_url"], ["Video", "video_url"]],
};
function OnboardingApp({ id, kind }: { id: string; kind: "ambulance" | "driver" }) {
  const q = useLoad(async () => { const [a, district] = await Promise.all([kind === "ambulance" ? gov.ambulanceApp(id) : gov.driverApp(id), districtNames()]); return { a, district }; }, kind + id);
  return <Loaded q={q}>{({ a, district }) => {
    const d = a.data;
    return (
      <>
        <div className="grid g2">
          {kind === "ambulance"
            ? <Details title="Vehicle" icon="ambulance" items={[["Vehicle number", text(d.registration_no)], ["Type", text(d.vehicle_type)], ["Owner", text(d.owner_name)], ["Mobile", text(d.mobile)], ["City", text(d.operating_city)], ["District", district(d.operating_district_id as string)]]} />
            : <Details title="Driver" icon="patient" items={[["Name", text(d.full_name)], ["Mobile", text(d.mobile)], ["Email", text(d.email)], ["Age", text(d.age)], ["Gender", label(d.gender)], ["Experience", text(d.driving_experience)], ["Licence number", text(d.licence_number)], ["Licence expiry", when(d.licence_expiry as string, true)], ["Assessment score", text(d.assessment_score)]]} />}
          <Details title="Application" icon="records" items={[["Reference", text(d.registration_ref_code ?? a.id)], ["Status", <Status key="s" v={label(a.status)} />], ["Received", when(a.created_at)], ["Last updated", when(a.updated_at)], ["Notes", text(d.query_box_notes)]]} />
          <Details title="Documents" icon="download" items={FILES[kind].map(([l, k]) => [l, <FileLink key={k} url={d[k]} />])} />
        </div>
        <Review path={`onboarding/${kind}-applications/${seg(id)}`} field="admin_status" notes status={a.status} what={String(d.registration_no ?? d.full_name ?? "This applicant")} done={q.reload} />
      </>
    );
  }}</Loaded>;
}
export function AmbulanceRegistration() { const id = useId(); return id ? <OnboardingApp id={id} kind="ambulance" /> : <NeedId list="/ambulance-approvals" what="an application" />; }
export function DriverRegistration() { const id = useId(); return id ? <OnboardingApp id={id} kind="driver" /> : <NeedId list="/driver-approvals" what="an application" />; }
