"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Btn, Icon, KV } from "./ui";
import { BRAND } from "@/lib/brand";

export type PopupId = "invalid-login" | "2fa" | "reset-link" | "reset-done" | "critical" | "icu-alert" | "amb-alert" | "ambulance-confirm" | "ambulance-done" | "hospital-confirm" | "hospital-done" | "report-done" | "staff-added" | "profile-saved" | "logout";
export const POPUP_LIST: [PopupId, string][] = [
  ["invalid-login", "Invalid Login Credentials"], ["2fa", "Two-Factor Authentication Successful"], ["reset-link", "Password Reset Link Sent"], ["reset-done", "Password Reset Successful"], ["critical", "Critical Emergency Incident Alert"],
  ["icu-alert", "Hospital Capacity Alert"], ["amb-alert", "Ambulance Availability Alert"], ["ambulance-confirm", "Ambulance Registration Confirmation"], ["ambulance-done", "Ambulance Registration Successful"], ["hospital-confirm", "Hospital Registration Confirmation"],
  ["hospital-done", "Hospital Registration Successful"], ["report-done", "Report Generated Successfully"], ["staff-added", "Government Staff Added Successfully"], ["profile-saved", "Profile and Settings Updated"], ["logout", "Logout Confirmation"],
];
type Ctx = { show: (id: PopupId) => void; close: () => void };
const C = createContext<Ctx>({ show: () => {}, close: () => {} });
export const useGovPopup = () => useContext(C);

export function GovPopupProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<PopupId | null>(null);
  const show = useCallback((p: PopupId) => setId(p), []);
  const close = useCallback(() => setId(null), []);
  const v = useMemo(() => ({ show, close }), [show, close]);
  return <C.Provider value={v}>{children}{id && <PopupView id={id} show={show} close={close} />}</C.Provider>;
}

const GREEN = ["#12A150", "#E4F7EC"], RED = ["#E5192D", "#FDE7EA"], AMBER = ["#E8920B", "#FEF1D6"], BLUE = ["#1D7FD6", "#E3F0FC"];

function PopupView({ id, show, close }: { id: PopupId; show: (p: PopupId) => void; close: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [close]);
  const go = (h: string) => { close(); router.push(h); };
  const Hero = ({ icon, c }: { icon: string; c: string[] }) => <div className="hero-ico gp-hero" style={{ background: c[1] }}><Icon name={icon} size={34} color={c[0]} /></div>;
  const title = (POPUP_LIST.find((p) => p[0] === id) ?? ["", ""])[1];
  let body: ReactNode = null; let wide = false;
  switch (id) {
    case "invalid-login": body = (<><Hero icon="cancel" c={RED} /><h2>Invalid Login Credentials</h2><p className="sub">The username or password you entered is incorrect. Please check your details and try again.</p>
      <div className="callout red mt" style={{ display: "block" }}><b>Possible reasons:</b><ul className="gp-list"><li>Incorrect username or password.</li><li>Caps Lock might be On.</li><li>Your account may be inactive. Contact the administrator.</li></ul></div>
      <div className="acts"><Btn variant="outline" onClick={close}>Try Again</Btn><Btn variant="danger" onClick={() => go("/forgot-password")}>Forgot Password?</Btn></div></>); break;
    case "2fa": body = (<><Hero icon="security" c={GREEN} /><h2>Two-Factor Authentication Successful!</h2><p className="sub">Your account has been securely verified with Two-Factor Authentication (2FA).</p><div className="acts"><Btn variant="danger" onClick={() => go("/dashboard")}>Continue to Dashboard</Btn></div></>); break;
    case "reset-link": body = (<><Hero icon="email" c={BLUE} /><h2>Password Reset Link Sent!</h2><p className="sub">A password reset link has been sent to your registered email address.</p><p className="gp-chip">tanmay.bhoir@aambu.org</p><p className="small muted" style={{ textAlign: "center" }}>Check your inbox (and spam folder) and follow the link to reset your password.</p><div className="acts"><Btn variant="danger" onClick={() => go("/login")}>Back to Login</Btn></div></>); break;
    case "reset-done": body = (<><Hero icon="success" c={GREEN} /><h2>Password Reset Successful!</h2><p className="sub">Your password has been reset successfully. You can now log in using your new password.</p><div className="acts"><Btn variant="danger" onClick={() => go("/login")}>Back to Login</Btn></div></>); break;
    case "critical": wide = true; body = (<><Hero icon="emergency" c={RED} /><h2 style={{ color: "var(--emergency)" }}>Critical Emergency Incident Alert</h2><p className="sub">A High-Priority Emergency Requires Immediate Attention</p>
      <div className="grid g2 mt"><div className="card" style={{ padding: 14 }}><KV items={[["Incident ID", "INC-78432"], ["Emergency Type", "Road Traffic Accident"], ["Location", "Ulwe, Navi Mumbai"]]} /></div><div className="card" style={{ padding: 14 }}><KV items={[["Priority", "Critical"], ["Reported At", "30 Nov 2026, 01:02 PM"], ["Patient(s)", "1 (Adult, Male)"]]} /></div></div>
      <div className="acts"><Btn variant="danger" icon="success" onClick={() => go("/incident-details")}>Acknowledge & Proceed</Btn><Btn variant="outline" onClick={() => go("/incident-details")}>View Incident Details</Btn></div></>); break;
    case "icu-alert": wide = true; body = (<><Hero icon="hospital" c={RED} /><h2>Hospital Capacity Alert</h2><p className="sub">ICU bed shortage detected at a registered hospital.</p>
      <div className="callout red mt"><b>ICU Shortage – Immediate Attention Required</b></div>
      <div className="grid g4 mt" style={{ textAlign: "center" }}>{[["Total Beds", "850"], ["Occupied Beds", "822 (96.7%)"], ["ICU Beds", "60"], ["ICU Available", "4 (6.7%)"]].map(([a, b]) => <div key={a} className="card" style={{ padding: 10 }}><div className="small muted">{a}</div><b>{b}</b></div>)}</div>
      <p className="small mt">S.S.K.M. Hospital, Kolkata – ICU occupancy has reached 93.3%. Please take immediate action to manage referrals and ambulance routing.</p>
      <div className="acts"><Btn variant="danger" onClick={() => go("/hospital-capacity")}>View Capacity</Btn><Btn variant="outline" onClick={close}>Dismiss</Btn></div></>); break;
    case "amb-alert": wide = true; body = (<><Hero icon="emergency" c={RED} /><h2>Ambulance Availability <span style={{ color: "var(--emergency)" }}>Alert</span></h2><p className="sub">Low ambulance availability in the selected area.</p>
      <div className="callout red mt"><span><b>Area:</b> North 24 Parganas · <b>Available:</b> 2 · <b>On Trip:</b> 18</span></div><p className="small mt">Availability is below the threshold (&lt; 3). Take immediate action to ensure timely emergency response.</p>
      <div className="acts"><Btn variant="outline" onClick={() => go("/fleet-map")}>View Availability</Btn><Btn variant="danger" icon="ambulance" onClick={close}>Dispatch Additional Ambulance</Btn></div></>); break;
    case "ambulance-confirm": wide = true; body = (<><Hero icon="ambulance" c={GREEN} /><h2>Ambulance Registration Confirmation</h2><p className="sub">Are you sure you want to register the following ambulance to the AAMBU system?</p>
      <div className="grid g2 mt"><KV items={[["Vehicle Number", "WB 19 AB 7042"], ["Ambulance Type", "BLS (Basic Life Support)"], ["Service Operator", "Zila Swasthya Samiti"]]} /><KV items={[["Operating District", "Kolkata"], ["Base Hospital", "SSKM Hospital"], ["Status", "Active"]]} /></div>
      <div className="acts"><Btn variant="outline" onClick={close}>Cancel</Btn><Btn variant="danger" onClick={() => show("ambulance-done")}>Confirm Registration</Btn></div></>); break;
    case "ambulance-done": body = (<><Hero icon="success" c={GREEN} /><h2>Ambulance Registration Successful!</h2><p className="sub">The ambulance has been successfully registered in the AAMBU system.</p><p className="gp-chip">AMB-REG-000845</p><div className="acts"><Btn variant="outline" onClick={close}>Close</Btn><Btn variant="danger" onClick={() => go("/ambulance-registration")}>View Registration Details</Btn></div></>); break;
    case "hospital-confirm": wide = true; body = (<><Hero icon="hospital" c={GREEN} /><h2>Confirm Hospital Registration?</h2><p className="sub">Please review the hospital details below before confirming the registration.</p>
      <div className="grid g2 mt"><KV items={[["Hospital Name", "Sunrise Multi-Speciality Hospital"], ["Location", "Navi Mumbai, Maharashtra"], ["Bed Capacity", "250 Beds"]]} /><KV items={[["Facility Type", "Multi-Speciality"], ["ICU Capacity", "30 Beds"], ["Emergency (24×7)", "Yes"]]} /></div>
      <div className="acts"><Btn variant="outline" onClick={close}>Cancel</Btn><Btn variant="danger" icon="success" onClick={() => show("hospital-done")}>Confirm Registration</Btn></div></>); break;
    case "hospital-done": body = (<><Hero icon="success" c={GREEN} /><h2>Hospital Registration Successful</h2><p className="sub">The hospital has been registered successfully.</p><div className="acts"><Btn variant="danger" onClick={() => go("/hospitals")}>Continue</Btn></div></>); break;
    case "report-done": body = (<><Hero icon="reports" c={GREEN} /><h2>Report Generated Successfully</h2><p className="sub">Your report has been generated successfully.</p><div className="acts"><Btn variant="danger" icon="download" onClick={() => go("/report-preview")}>Download Report</Btn><Btn variant="outline" onClick={close}>Close</Btn></div></>); break;
    case "staff-added": body = (<><Hero icon="care_team" c={GREEN} /><h2>Government Staff Added Successfully</h2><p className="sub">The government staff member has been added successfully.</p><div className="acts"><Btn variant="danger" onClick={() => go("/staff")}>Continue</Btn></div></>); break;
    case "profile-saved": body = (<><Hero icon="success" c={GREEN} /><h2>Profile and Settings Updated Successfully!</h2><p className="sub">Your profile and settings have been updated successfully.</p><div className="acts"><Btn variant="danger" onClick={close}>Continue</Btn></div></>); break;
    case "logout": body = (<><Hero icon="logout" c={RED} /><h2>Logout Confirmation</h2><p className="sub">Are you sure you want to logout?</p><div className="acts"><Btn variant="outline" onClick={close}>Cancel</Btn><Btn variant="danger" icon="logout" onClick={async () => {
  try {
    const response = await fetch("/api/session/logout", {
      method: "POST",
      credentials: "same-origin",
    });

    if (!response.ok) {
      window.alert("Logout failed. Please try again.");
      return;
    }

    window.location.replace("/login");
  } catch {
    window.alert("Unable to connect to the server.");
  }
}}>Logout</Btn></div></>); break;
  }
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={ref} className={`modal gp-modal ${wide ? "w-lg" : "w-sm"}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <button className="iconbtn x" aria-label="Close dialog" onClick={close}><Icon name="close" size={16} /></button>
        <div className="gp-brand"><img src={BRAND.logo} alt="" width={40} height={40} /><span><b>{BRAND.name}</b><small>Government Portal</small></span></div>
        {body}
      </div>
    </div>
  );
}
