"use client";
import { useEffect } from "react";
import { Btn, Icon } from "./ui";

export type PopupDef = { id: string; title: string; text: string; icon: string; tone: "green" | "red" | "amber" | "blue"; ok: string; alt?: string };
const T = { green: ["#12A150", "#E4F7EC"], red: ["#E5192D", "#FDE7EA"], amber: ["#E8920B", "#FEF1D6"], blue: ["#1D7FD6", "#E3F0FC"] } as const;

export const POPUPS: PopupDef[] = [
  { id: "login-verified", title: "Login Verification Success", text: "Your identity is verified. Opening the Control Room Dashboard.", icon: "success", tone: "green", ok: "Go to Dashboard" },
  { id: "reset-link-sent", title: "Password Reset Link Sent", text: "We sent a reset link to your registered email. It stays valid for 15 minutes.", icon: "email", tone: "blue", ok: "Back to Login" },
  { id: "reset-done", title: "Password Reset Successful", text: "Your password has been updated. Log in with the new password.", icon: "success", tone: "green", ok: "Log In" },
  { id: "incoming-call", title: "Incoming Emergency Call", text: "New 108 call from +91 98200 12345 · Andheri (E), Mumbai.", icon: "audio_call", tone: "red", ok: "Answer Call", alt: "Decline" },
  { id: "ai-escalation", title: "AI Unanswered Call Escalation", text: "A call went unanswered for 30 seconds and was escalated to the control room.", icon: "warning", tone: "amber", ok: "Take Over Call", alt: "Dismiss" },
  { id: "case-created", title: "Call Verified and Case Created", text: "Case AAMBU108-7822 has been created and is ready for ambulance assignment.", icon: "success", tone: "green", ok: "Assign Ambulance" },
  { id: "confirm-assign", title: "Confirm Ambulance Assignment", text: "Assign ambulance MH-01-1085 (ETA 8 min) to case AAMBU108-7822?", icon: "ambulance", tone: "blue", ok: "Confirm", alt: "Cancel" },
  { id: "assign-accepted", title: "Ambulance Assignment Accepted", text: "MH-01-1085 accepted the assignment and is heading to the patient.", icon: "success", tone: "green", ok: "Track Ambulance" },
  { id: "reassign", title: "Ambulance Unavailable / Reassignment", text: "MH-01-1085 is unavailable. The next nearest ambulance MH-01-1079 (ETA 11 min) is suggested.", icon: "warning", tone: "amber", ok: "Reassign", alt: "Choose Another" },
  { id: "prealert-sent", title: "Hospital Pre-Alert Confirmation", text: "KEM Hospital has been pre-alerted with patient details and ETA.", icon: "hospital", tone: "green", ok: "Done" },
  { id: "hospital-accepted", title: "Hospital Acceptance Confirmation", text: "KEM Hospital accepted the patient. Bed and care team are ready.", icon: "hospital", tone: "green", ok: "Continue" },
  { id: "pickup", title: "Patient Pickup Confirmation", text: "Confirm that the patient has been picked up and is on board.", icon: "patient", tone: "blue", ok: "Confirm Pickup", alt: "Cancel" },
  { id: "handover", title: "Patient Handover Confirmation", text: "Confirm that the patient was handed over to the hospital team.", icon: "handover", tone: "blue", ok: "Confirm Handover", alt: "Cancel" },
  { id: "case-closure", title: "Case Closure Confirmation", text: "Close case AAMBU108-7822? This cannot be undone.", icon: "records", tone: "amber", ok: "Close Case", alt: "Cancel" },
  { id: "shift-handover", title: "Shift Handover Confirmation", text: "Hand over the control room to the incoming shift supervisor?", icon: "care_team", tone: "blue", ok: "Confirm Handover", alt: "Cancel" },
];

export function Popup108({ p, onClose }: { p: PopupDef; onClose: () => void }) {
  const [c, bg] = T[p.tone];
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  return (
    <div className="overlay" role="presentation" onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, display: "grid", placeItems: "center", padding: 16, background: "rgba(7,42,106,.45)" }}>
      <div className="modal w-sm" role="dialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.stopPropagation()}>
        <div className="hero-ico" style={{ background: bg }}><Icon name={p.icon} size={30} color={c} /></div>
        <h2>{p.title}</h2><p className="sub">{p.text}</p>
        <div className="acts"><Btn variant={p.tone === "red" || p.tone === "amber" ? "danger" : "primary"} onClick={onClose}>{p.ok}</Btn>{p.alt && <Btn variant="outline" onClick={onClose}>{p.alt}</Btn>}</div>
      </div>
    </div>
  );
}
