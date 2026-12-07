"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Btn, Icon, KV, Badge, Callout } from "./ui";
import { PATIENT } from "@/lib/data";

export type ModalKind = "emergency" | "incomingAmbulance" | "videoIncoming" | "admissionRequest" | "bedReservation" | "careTeam" | "admission" | "discharge" | "logout" | "bedReserved" | "handoverDone";
type Ctx = { open: (k: ModalKind) => void; close: () => void; toast: (m: string) => void };
const C = createContext<Ctx>({ open: () => {}, close: () => {}, toast: () => {} });
export const useModal = () => useContext(C);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<ModalKind | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();
  const lastFocus = useRef<HTMLElement | null>(null);
  const open = useCallback((k: ModalKind) => { lastFocus.current = document.activeElement as HTMLElement; setKind(k); }, []);
  const close = useCallback(() => { setKind(null); lastFocus.current?.focus?.(); }, []);
  const toast = useCallback((m: string) => { setMsg(m); setTimeout(() => setMsg(null), 3200); }, []);
  const value = useMemo(() => ({ open, close, toast }), [open, close, toast]);
  return (
    <C.Provider value={value}>
      {children}
      {kind && <Dialog kind={kind} close={close} open={open} toast={toast} go={(h) => { close(); router.push(h); }} />}
      {msg && <div className="toast" role="status"><Icon name="success" size={18} color="#4ADE80" />{msg}</div>}
    </C.Provider>
  );
}

type DP = { kind: ModalKind; close: () => void; open: (k: ModalKind) => void; toast: (m: string) => void; go: (h: string) => void };
function Dialog({ kind, close, open, toast, go }: DP) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") { const f = el.querySelectorAll<HTMLElement>("button,a[href],input,select"); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener("keydown", key); const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [close]);

  const Hero = ({ icon, color, bg }: { icon: string; color: string; bg: string }) => <div className="hero-ico" style={{ background: bg }}><Icon name={icon} size={30} color={color} /></div>;
  let title = "", width = "", body: React.ReactNode = null;

  switch (kind) {
    case "emergency": title = "108 Emergency Alert"; body = (<>
      <div className="callout red" style={{ justifyContent: "center", flexDirection: "column", alignItems: "center", textAlign: "center" }}><b style={{ color: "var(--emergency)", fontSize: 22 }}>108 EMERGENCY ALERT</b><span>Incoming Emergency Patient</span></div>
      <p className="mt" style={{ textAlign: "center", fontSize: 14 }}>A 108 emergency case is en route to your hospital.</p>
      <div className="grid g2 mt"><div className="card" style={{ padding: 14 }}><KV items={[["Patient", "Ravi Mehta"], ["Age / Sex", "32 Yrs / Male"]]} /></div><div className="card" style={{ padding: 14 }}><KV items={[["Condition", <span style={{ color: "var(--emergency)" }}>Road Traffic Accident</span>], ["Pickup", "Ring Road, Sector 9"]]} /></div></div>
      <div className="row mt" style={{ justifyContent: "center" }}><Badge tone="red">ETA: 8 minutes</Badge></div>
      <div className="acts"><Btn variant="green" icon="success" data-autofocus onClick={() => { toast("Patient accepted — preparing hospital"); go("/pre-alerts/AMB-108-4452"); }}>Accept Patient</Btn><Btn variant="outline-red" onClick={close}>Decline</Btn></div></>); break;
    case "incomingAmbulance": title = "Incoming Ambulance Alert"; body = (<>
      <p className="sub">An ambulance is on the way to your hospital</p>
      <div className="grid g2 mt"><div className="mini-map" style={{ height: 130, display: "grid", placeItems: "center" }}><Icon name="ambulance" size={72} color="var(--emergency)" /></div><KV items={[["Ambulance ID", "AAMBU-2145"], ["Current Location", "MG Road, 4.6 km away"], ["Estimated Arrival", "12 minutes"], ["Patient", "Male, 32 years"], ["Condition", "Road Traffic Accident – Multiple injuries, Stable"]]} /></div>
      <div className="acts"><Btn variant="primary" icon="eye" data-autofocus onClick={() => go("/ambulance-tracking")}>View Details</Btn><Btn variant="outline" icon="close" onClick={close}>Dismiss</Btn></div></>); break;
    case "videoIncoming": title = "Incoming Doctor Video Call"; width = "w-sm"; body = (<>
      <div className="row mt" style={{ alignItems: "flex-start" }}><div className="av lg" style={{ borderRadius: 14 }}>AM</div><div><b>Dr. Arjun Menon</b><div className="muted small">Emergency Medicine Specialist · AAMBU Central Command</div><KV items={[["Purpose", "Discuss incoming emergency patient"], ["Patient", "Male, 34 yrs (Trauma – RTA)"], ["Call Time", "Now"]]} /></div></div>
      <div className="acts"><Btn variant="teal" icon="video_call" data-autofocus onClick={() => go("/video-call")}>Join Call</Btn><Btn variant="outline-red" icon="cancel" onClick={close}>Decline</Btn></div></>); break;
    case "admissionRequest": title = "Incoming Patient – Admission Request"; width = "w-lg"; body = (<>
      <p className="sub">A patient is arriving at your hospital via AAMBU 108 ambulance.</p>
      <div className="grid g2 mt"><div className="card" style={{ padding: 14 }}><KV items={[["Name", PATIENT.name], ["Age / Gender", "56 Years / Male"], ["Ambulance ID", PATIENT.amb], ["Priority", <Badge tone="red">Emergency</Badge>]]} /></div><div className="card" style={{ padding: 14 }}><KV items={[["Condition", PATIENT.condition], ["Location", "3.2 km away"], ["ETA", `${PATIENT.eta} minutes`]]} /></div></div>
      <div className="grid g2 mt"><Callout tone="blue" icon="beds"><b>Bed Requirement</b><br />ICU Bed (with Monitoring)</Callout><Callout tone="green" icon="care_team"><b>Recommended Care Team</b><br />Trauma · Orthopedic · General Surgery</Callout></div>
      <div className="acts"><Btn variant="primary" icon="success" data-autofocus onClick={() => { toast("Admission request accepted"); go("/patient-admission"); }}>Accept Patient</Btn><Btn variant="outline-red" icon="cancel" onClick={close}>Decline</Btn></div></>); break;
    case "bedReservation": title = "Bed Reservation Confirmation"; body = (<>
      <Hero icon="beds" color="var(--primary)" bg="var(--mint)" /><p className="sub" style={{ marginTop: -4 }}>Reserve this bed for the incoming patient?</p>
      <div className="grid g2 mt"><KV items={[["Ward", "ICU"], ["Bed No.", "ICU-07"], ["Status", <Badge tone="amber">Reserved</Badge>]]} /><KV items={[["Patient", "Mr. Ramesh Patil"], ["UHID", "UH102938"]]} /></div>
      <div className="acts"><Btn variant="primary" data-autofocus onClick={() => open("bedReserved")}>Confirm Reservation</Btn><Btn variant="outline-red" onClick={close}>Cancel</Btn></div></>); break;
    case "careTeam": title = "Care Team Activation Confirmation"; width = "w-lg"; body = (<>
      <p className="sub">Are you sure you want to activate the care team for the incoming patient?</p>
      <div className="grid g2 mt"><div className="card" style={{ padding: 14 }}><KV items={[["Patient ID", "P10876"], ["Name", "Mr. Suresh Kumar"], ["Condition", <span style={{ color: "var(--emergency)" }}>Chest Pain (Suspected Cardiac Event)</span>], ["ETA", "8 Minutes"]]} /></div>
        <div className="card" style={{ padding: 14 }}><b>Care Team to be Activated</b><KV items={[["Lead Doctor", "Dr. Anil Verma – Cardiologist"], ["Nurse Team", "Staff Nurses (2)"], ["Support", "ER Technician, ICU"], ["Department", "Emergency & Cardiology"]]} /></div></div>
      <div className="acts"><Btn variant="primary" icon="care_team" data-autofocus onClick={() => { toast("Care team activated"); close(); }}>Activate Care Team</Btn><Btn variant="outline-red" icon="cancel" onClick={close}>Cancel</Btn></div></>); break;
    case "admission": title = "Patient Admission Confirmation"; body = (<>
      <div className="card" style={{ padding: 14 }}><b>Patient Information</b><KV items={[["Name", "Mr. Arjun Kumar"], ["Age / Gender", "42 Years / Male"], ["AAMBU ID", "AAMBU784562"]]} /></div>
      <div className="card mt" style={{ padding: 14 }}><KV items={[["Hospital", "City Care Hospital"], ["Admission To", "ICU"], ["Bed No.", "ICU – 05"]]} /></div>
      <div className="mt"><Callout tone="green" icon="success"><b>Confirm Admission?</b><br />This will admit the patient to ICU – Bed No. ICU – 05 and create a hospital record.</Callout></div>
      <div className="acts"><Btn variant="primary" data-autofocus onClick={() => { toast("Patient admitted to ICU – Bed 05"); go("/patients/HP12345678"); }}>Confirm</Btn><Btn variant="outline-red" icon="cancel" onClick={close}>Cancel</Btn></div></>); break;
    case "discharge": title = "Patient Discharge Confirmation"; body = (<>
      <Callout tone="green" icon="success"><b>Are you sure you want to discharge this patient from the hospital?</b></Callout>
      <div className="card mt" style={{ padding: 14 }}><b>Patient Details</b><KV items={[["Patient Name", "Mr. Suresh Kumar"], ["Age / Gender", "56 Years / Male"], ["Admission Date", "15 Jan 2025, 02:30 PM"], ["Department", "Cardiology"], ["Bed / Ward", "Ward A – Bed A-07"]]} /></div>
      <div className="acts"><Btn variant="primary" data-autofocus onClick={() => { toast("Patient discharged"); go("/case-closure"); }}>Confirm Discharge</Btn><Btn variant="outline-red" icon="cancel" onClick={close}>Cancel</Btn></div></>); break;
    case "logout": title = "Logout Confirmation"; width = "w-sm"; body = (<>
      <Hero icon="logout" color="var(--emergency)" bg="var(--danger-bg)" /><p className="sub" style={{ marginTop: -4 }}>Are you sure you want to log out of the AAMBU Hospital Portal?</p>
      <div className="acts"><Btn variant="danger" icon="logout" data-autofocus onClick={() => go("/login")}>Logout</Btn><Btn variant="outline" onClick={close}>Cancel</Btn></div></>); break;
    case "bedReserved": title = "Bed Reservation Confirmation"; body = (<>
      <Hero icon="success" color="var(--success)" bg="var(--success-bg)" /><p className="bold" style={{ textAlign: "center", fontSize: 18 }}>Bed Reserved Successfully!</p><p className="sub">The bed has been reserved for the incoming patient.</p>
      <div className="grid g2 mt"><KV items={[["Patient ID", "P-4588"], ["Patient Name", "Rakesh Kumar"], ["Source", "108 Emergency"]]} /><KV items={[["Reserved Bed", "ICU – Bed 05"], ["Ward", "Intensive Care Unit (ICU)"], ["Valid Till", "Today, 12:00 PM"]]} /></div>
      <div className="acts"><Btn variant="outline" onClick={() => go("/bed-capacity")}>View Bed Status</Btn><Btn variant="primary" data-autofocus onClick={close}>OK</Btn></div></>); break;
    case "handoverDone": title = "Patient Handover Confirmation"; body = (<>
      <div className="card" style={{ padding: 14 }}><KV items={[["Name", "Mr. Arjun Kumar"], ["Age / Gender", "42 Years / Male"], ["AAMBU ID", "AAMBU784562"], ["Case Type", "Chest Pain (Suspected MI)"]]} /></div>
      <div className="grid g3 mt" style={{ fontSize: 12, textAlign: "center" }}><div><b>Arrived At</b><br />30 Nov 2026, 10:24 AM</div><div><b>Handover Time</b><br />30 Nov 2026, 10:37 AM</div><div><b>Admitted To</b><br />ICU – Bed No. ICU-05</div></div>
      <div className="mt"><Callout tone="green" icon="success"><b>Patient Handover Completed!</b><br />The patient has been successfully handed over from the ambulance team to the hospital care team.</Callout></div>
      <div className="acts"><Btn variant="primary" icon="success" data-autofocus onClick={close}>OK</Btn></div></>); break;
  }
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={ref} className={`modal ${width}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <button className="iconbtn x" aria-label="Close dialog" onClick={close}><Icon name="close" size={16} /></button>
        <h2>{title}</h2>{body}
      </div>
    </div>
  );
}
