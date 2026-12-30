export const TODAY = "";
export const HOSPITAL = "AAMBU 108 Control Room";
export const USER = { name: "Control Room Operator", role: "Control Room" };

export type NavItem = { label: string; href: string; icon: string; match: string[]; badge?: number };
export const NAV_GROUPS: { title?: string; color: string; items: NavItem[] }[] = [
  { color: "#5EEAD4", items: [{ label: "Dashboard", href: "/dashboard", icon: "dashboard", match: ["/dashboard", "/control-room"] }] },
  { title: "Emergency Response", color: "#FF8A96", items: [
    { label: "Incoming Calls", href: "/incoming-calls", icon: "audio_call", match: ["/incoming-calls", "/live-emergency", "/register-new-call", "/patient-and-caller", "/emergency-type", "/call-verification", "/ai-", "/missed-calls"], badge: 12 },
    { label: "Case Management", href: "/select-nearest-available-ambulance", icon: "emergency", match: ["/select-", "/ambulance-assignment", "/hospital-coordination", "/hospital-selection", "/emergency-dispatch", "/ambulance-and-hospital", "/dispatch-", "/live-fleet", "/ambulance-en-route", "/ambulance-arrival", "/patient-", "/case-", "/emergency-case", "/emergency-escalation", "/hospital-rejection", "/multiple-casualty"] },
  ] },
  { title: "Resources", color: "#7DD3FC", items: [
    { label: "Ambulance Management", href: "/ambulance-fleet-management", icon: "ambulance", match: ["/ambulance-fleet", "/ambulance-management", "/ambulance-breakdown", "/ambulance-maintenance"] },
    { label: "Hospital Management", href: "/hospital-network-management", icon: "hospital", match: ["/hospital-network", "/hospital-bed"] },
    { label: "Staff & Shift Roster", href: "/shift-roster-dashboard", icon: "care_team", match: ["/shift-", "/manage-shifts", "/staff-"] },
  ] },
  { title: "Insights & Admin", color: "#FCD34D", items: [
    { label: "Reports & Analytics", href: "/reports-and-analytics", icon: "analytics", match: ["/reports-", "/government-", "/emergency-response-time"] },
    { label: "Notifications", href: "/notifications-and-alerts", icon: "notifications", match: ["/notifications"], badge: 3 },
    { label: "Settings", href: "/account-settings", icon: "settings", match: ["/account-settings", "/system-", "/network-connection"] },
  ] },
];
export const NAV_BOTTOM: NavItem[] = [{ label: "Help & Support", href: "/help-and-support", icon: "support", match: ["/help-and-support"] }];

export const PATIENT = {
  id: "", name: "Not reported", age: "Not reported", gender: "Not reported",
  condition: "Not reported", amb: "", priority: "", eta: "", doctor: "", dept: ""
};
export const CALLS: {date:string; time:string; type:string; who:string; dur:string; status:string}[] = [];
export const NOTIFS: {type:string; icon:string; tone:string; t:string; state:string; time:string; d:string}[] = [];

export const HOSPITAL_TYPES = ["Select hospital type", "Government", "Private", "Multi-Specialty", "Trauma Centre", "Clinic / Nursing Home"];
export const STATES = ["Select state", "Maharashtra", "Gujarat", "Karnataka", "Tamil Nadu", "Delhi", "Uttar Pradesh", "Rajasthan"];
