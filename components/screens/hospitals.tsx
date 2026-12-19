"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bar, Callout, Card, Status } from "../ui";
import { Details, Empty, FileLink, GovForm, Loaded, NeedId, Records, Stats, statusCol, useId, type FormValues } from "../gov-bits";
import { useDialog } from "../gov-popups";
import { call, capacity, count, gov, icuLow, isApproved, label, names, seg, soft, text, useLoad, when, type Bed, type Hospital } from "@/lib/gov-data";

export const hospitalHref = (h: { id: string }) => `/hospital-details?id=${seg(h.id)}`;
const ofTotal = (free?: number, total?: number) => free == null ? "Not reported" : total ? `${free} of ${total}` : String(free);
const load = async () => { const [rows, districts] = await Promise.all([gov.hospitals(), soft(gov.districts())]); return { rows, district: names(districts, (d) => d.name) }; };

export function HospitalCapacity() {
  const q = useLoad(load, "", 60);
  return <Loaded q={q}>{({ rows, district }) => {
    const live = rows.filter(isApproved); const beds = capacity(live, "beds"), icu = capacity(live, "icu");
    const low = live.filter(icuLow);
    const used = live.filter((h) => h.data.total_beds && h.data.available_beds != null).map((h) => ({ h, pct: Math.max(0, Math.round((1 - h.data.available_beds! / h.data.total_beds!) * 100)) })).sort((a, b) => b.pct - a.pct).slice(0, 8);
    return (
      <>
        <Stats items={[["hospital", live.length, "Approved Hospitals", "teal"], ["beds", beds.free.toLocaleString("en-IN"), "Beds Available", "green", `${beds.reporting} of ${live.length} hospitals reporting`], ["vitals", icu.free.toLocaleString("en-IN"), "ICU Beds Available", "blue", `${icu.reporting} of ${live.length} hospitals reporting`], ["warning", low.length, "Hospitals Low on ICU Beds", "red"]]} />
        <div className="grid g2">
          <Card title="Beds in Use" icon="beds">{used.length ? <div className="col" style={{ gap: 12 }}>{used.map(({ h, pct }) => <div key={h.id}><div className="row between small"><b>{text(h.data.name)}</b><span>{h.data.available_beds} of {h.data.total_beds} free</span></div><Bar pct={pct} /></div>)}</div> : <Empty icon="beds">No hospital has reported both its total and available beds.</Empty>}</Card>
          <Card title="Hospitals Needing Attention" icon="warning">{low.length ? <div className="col" style={{ gap: 10 }}>{low.map((h) => <Callout key={h.id} tone={h.data.icu_available ? "amber" : "red"} icon="warning"><Link href={hospitalHref(h)}><b>{text(h.data.name)}</b></Link><br />{h.data.icu_available} of {h.data.icu_total} ICU beds available</Callout>)}</div> : <Empty icon="success">No hospital reports fewer than 20% of its ICU beds available.</Empty>}</Card>
        </div>
        <div className="mt"><Records title="Capacity by Hospital" icon="hospital" name="Hospital capacity" rows={live} href={hospitalHref} cols={[
          { h: "Hospital", f: (h) => text(h.data.name) }, { h: "District", f: (h) => district(h.data.district_id), filter: true }, { h: "Type", f: (h) => label(h.data.facility_type), filter: true },
          { h: "Beds Available", f: (h) => ofTotal(h.data.available_beds, h.data.total_beds) }, { h: "ICU Available", f: (h) => ofTotal(h.data.icu_available, h.data.icu_total) }, { h: "Updated", f: (h) => when(h.updated_at) }]} /></div>
      </>
    );
  }}</Loaded>;
}

export function Hospitals() {
  const q = useLoad(load);
  return <Loaded q={q}>{({ rows, district }) => {
    const n = (s: string) => rows.filter((h) => h.status === s).length;
    return (
      <>
        <Stats items={[["hospital", rows.length, "Total Hospitals", "teal"], ["success", n("approved"), "Approved", "green"], ["cancel", n("rejected"), "Rejected", "red"], ["trip_history", rows.length - n("approved") - n("rejected"), "Not Yet Approved", "amber"]]} />
        <Records name="Hospitals" rows={rows} href={hospitalHref} cols={[
          { h: "Code", f: (h) => text(h.data.hospital_code) }, { h: "Hospital", f: (h) => text(h.data.name) }, { h: "City", f: (h) => text(h.data.city), filter: true }, { h: "District", f: (h) => district(h.data.district_id), filter: true },
          { h: "Type", f: (h) => label(h.data.facility_type), filter: true }, { h: "Total Beds", f: (h) => text(h.data.total_beds) }, statusCol((h: Hospital) => label(h.status))]} />
      </>
    );
  }}</Loaded>;
}

export function HospitalDetails() {
  const id = useId();
  return id ? <HospitalView id={id} /> : <NeedId list="/hospitals" what="a hospital" />;
}
function HospitalView({ id }: { id: string }) {
  const q = useLoad(async () => { const [h, beds, districts] = await Promise.all([gov.hospital(id), gov.hospitalBeds(id), soft(gov.districts())]); return { h, beds, district: names(districts, (d) => d.name) }; }, id, 60);
  return <Loaded q={q}>{({ h, beds, district }) => (
    <>
      <div className="grid g2">
        <HospitalInfo h={h} district={district} />
        <Details title="Capacity" icon="beds" items={[["Beds available", ofTotal(h.data.available_beds, h.data.total_beds)], ["ICU beds available", ofTotal(h.data.icu_available, h.data.icu_total)], ["Emergency beds", text(h.data.er_beds)], ["General beds", text(h.data.general_beds)], ["Private beds", text(h.data.private_beds)], ["Operation theatre beds", text(h.data.ot_beds)], ["Ventilators available", text(h.data.ventilators_available)], ["Last updated", when(h.updated_at)]]} />
        <HospitalLicence h={h} />
        <Card title="Beds by Department" icon="care_team">{beds.length
          ? <div className="col" style={{ gap: 10 }}>{count(beds, (b) => text(b.data.department_name)).map(([name, total]) => <div key={name} className="row between"><b>{name}</b><span className="muted">{beds.filter((b) => text(b.data.department_name) === name && b.status === "available").length} of {total} free</span></div>)}</div>
          : <Empty icon="beds">This hospital has not listed its beds.</Empty>}</Card>
      </div>
      {beds.length > 0 && <div className="mt"><Records title="Bed List" icon="beds" name="Hospital beds" rows={beds} cols={[{ h: "Bed", f: (b) => text(b.data.bed_number) }, { h: "Department", f: (b) => text(b.data.department_name), filter: true }, { h: "Type", f: (b) => label(b.data.bed_type), filter: true }, statusCol((b: Bed) => label(b.status)), { h: "Updated", f: (b) => when(b.updated_at) }]} /></div>}
    </>
  )}</Loaded>;
}
export const HospitalInfo = ({ h, district }: { h: Hospital; district: (id?: string) => string }) => <Details title="Hospital" icon="hospital" items={[["Name", text(h.data.name)], ["Code", text(h.data.hospital_code)], ["Type", label(h.data.facility_type)], ["Status", <Status key="s" v={label(h.status)} />], ["Address", [h.data.address, h.data.city, h.data.state, h.data.pin_code].filter(Boolean).join(", ") || "—"], ["District", district(h.data.district_id)], ["Phone", text(h.data.contact_number)], ["Emergency contact", text(h.data.emergency_contact)], ["Email", text(h.data.hospital_email)], ["Operating hours", text(h.data.operating_hours)]]} />;
export const HospitalLicence = ({ h }: { h: Hospital }) => <Details title="Licence" icon="security" items={[["Licence number", text(h.data.hospital_license_no)], ["Issued by", text(h.data.issuing_authority)], ["Valid from", when(h.data.license_valid_from, true)], ["Valid to", when(h.data.license_valid_to, true)], ["Licence document", <FileLink key="f" url={h.data.license_document_url} />]]} />;

export function AddHospital() {
  const router = useRouter(); const dialog = useDialog(); const q = useLoad(() => gov.districts());
  const save = async (v: FormValues) => {
    if (Number(v.available_beds ?? 0) > Number(v.total_beds ?? Infinity)) throw new Error("Available beds cannot be more than total beds.");
    if (Number(v.icu_available ?? 0) > Number(v.icu_total ?? Infinity)) throw new Error("Available ICU beds cannot be more than total ICU beds.");
    const h = await call<Hospital>("hospitals", "POST", { ...v, approval_status: "approved" });
    dialog({ icon: "success", title: "Hospital registered", text: <><b>{h.data.name}</b> is now an approved hospital in the network.</>, confirm: "View hospital", cancel: "Close", run: () => router.push(hospitalHref(h)) });
  };
  return <Loaded q={q}>{(districts) => <GovForm submit="Register Hospital" onSave={save} sections={[
    { title: "Hospital", icon: "hospital", fields: [
      { n: "name", l: "Hospital name", req: true }, { n: "hospital_code", l: "Hospital code" },
      { n: "facility_type", l: "Facility type", t: "select", req: true, o: ["Government", "Private", "Multi-Specialty", "Super Speciality", "Community Health Centre"].map((x) => [x, x]) }, { n: "contact_number", l: "Phone", t: "tel", req: true },
      { n: "hospital_email", l: "Email", t: "email" }, { n: "emergency_contact", l: "Emergency contact", t: "tel" }] },
    { title: "Address", icon: "location", fields: [{ n: "address", l: "Address", req: true, wide: true }, { n: "city", l: "City", req: true }, { n: "state", l: "State" }, { n: "pin_code", l: "PIN code" }, { n: "district_id", l: "District", t: "select", req: true, o: districts.map((d) => [d.id, d.data.name ?? d.id]) }] },
    { title: "Licence", icon: "security", fields: [{ n: "hospital_license_no", l: "Licence number", req: true }, { n: "issuing_authority", l: "Issued by" }, { n: "license_valid_from", l: "Valid from", t: "date" }, { n: "license_valid_to", l: "Valid to", t: "date" }] },
    { title: "Beds", icon: "beds", fields: [["total_beds", "Total beds"], ["available_beds", "Beds available now"], ["icu_total", "Total ICU beds"], ["icu_available", "ICU beds available now"]].map(([n, l]) => ({ n, l, t: "number" as const, min: 0, max: 100000 })) },
  ]} />}</Loaded>;
}
