"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Btn, Callout, Card } from "@/components/ui";
import { getGovCsrfToken, sessionFetch } from "@/lib/session";
import { hospitalAPI } from "@/lib/gov-hospital";
import { getField } from "@/lib/gov-emergency";

type District = { id: string; name: string };

export function GovIncidentCreate() {
  const [districts, setDistricts] = useState<District[]>([]);
  const [district, setDistrict] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ id: string; code: string } | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const [meResponse, rows] = await Promise.all([sessionFetch("/api/bridge/me", { signal: controller.signal }), hospitalAPI.districts(controller.signal)]);
        if (!meResponse.ok) throw new Error("Could not verify your account.");
        const me = await meResponse.json();
        const scope = String(me.district_id ?? "");
        const accessible = rows.filter(r => r.status === "active" && (String(me.role).toLowerCase() === "super_admin" || r.id === scope));
        if (!controller.signal.aborted) {
          setDistricts(accessible.map(r => ({ id: r.id, name: getField(r, "name", r.id) })));
          if (accessible.length === 1) setDistrict(accessible[0].id);
        }
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Could not load districts."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || created) return;
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const emergencyType = text("emergency_type"), location = text("pickup_location"), phone = text("patient_phone");
    if (!districts.some(d => d.id === district) || !emergencyType || !location) { setError("Select a district and enter the emergency type and pickup location."); return; }
    if (phone && !/^\+?[0-9]{10,15}$/.test(phone)) { setError("Enter a valid phone number with 10 to 15 digits."); return; }
    const body = { district_id: district, emergency_type: emergencyType, pickup_location: location, ...(text("patient_name") ? { patient_name: text("patient_name") } : {}), ...(phone ? { patient_phone: phone } : {}), ...(text("patient_summary") ? { patient_summary: text("patient_summary") } : {}), priority: text("priority"), num_patients: Number(text("num_patients")) };
    if (!Number.isSafeInteger(body.num_patients) || body.num_patients < 1) { setError("Enter at least one patient."); return; }
    const csrf = getGovCsrfToken();
    if (!csrf) { setError("Your session is unavailable. Please sign in again."); return; }
    locked.current = true; setSaving(true); setError("");
    try {
      const response = await sessionFetch("/api/bridge/trips", { method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify(body) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.detail === "string" ? result.detail : typeof result.error === "string" ? result.error : `Could not create incident (${response.status}).`);
      if (typeof result.id !== "string") throw new Error("The response did not include an incident ID. Check the incident list before retrying.");
      setCreated({ id: result.id, code: typeof result.data?.case_code === "string" ? result.data.case_code : result.id });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create incident. Check the list before retrying."); }
    finally { locked.current = false; setSaving(false); }
  }

  return <>
    <Callout tone="blue">This creates an incident record. Ambulance assignment is a separate control-room action.</Callout>
    {error && <p className="callout red" role="alert">{error}</p>}
    {created ? <Card title="Incident created"><p role="status">Case: <strong>{created.code}</strong></p><div className="row wrap mt"><Btn href="/incidents" variant="outline">Incident list</Btn><Link className="btn btn-danger" href={`/incident-details?id=${encodeURIComponent(created.id)}`}>View incident</Link></div></Card> :
      <form onSubmit={submit}><fieldset disabled={loading || saving} style={{ border: 0, padding: 0 }}><Card title="Emergency details" icon="records"><div className="grid g2">
        <label>District *<select className="select" required value={district} onChange={e => setDistrict(e.target.value)}><option value="">Select district</option>{districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Emergency type *<input className="input" name="emergency_type" required maxLength={100} placeholder="For example, road accident" /></label>
        <label>Pickup location *<input className="input" name="pickup_location" required maxLength={300} placeholder="Address or nearby landmark" /></label>
        <label>Priority<select className="select" name="priority" defaultValue="high"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
        <label>Patient name<input className="input" name="patient_name" maxLength={150} /></label>
        <label>Contact number<input className="input" name="patient_phone" type="tel" placeholder="10 to 15 digits" /></label>
        <label>Number of patients *<input className="input" name="num_patients" type="number" min="1" step="1" defaultValue="1" required /></label>
        <label>Additional details<textarea className="textarea" name="patient_summary" maxLength={1000} /></label>
      </div></Card><div className="g-formbar"><Btn href="/incidents" variant="outline">Cancel</Btn><Btn type="submit" variant="danger" disabled={loading || saving || !districts.length}>{saving ? "Creating..." : "Create incident"}</Btn></div></fieldset></form>}
  </>;
}
