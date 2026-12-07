export const TODAY = "30 Nov 2026";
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

export const PATIENT = { id: "HP12345678", name: "Ramesh Patil", age: 56, gender: "Male", condition: "Chest Pain (Suspected MI)", amb: "AAMBU-108-4452", priority: "Critical", eta: 8, doctor: "Dr. Priya Sharma", dept: "Cardiology" };

export const VITALS = { bp: "150/92", hr: 108, spo2: 96, temp: 37.2, rr: 24 };

export const ALERTS = [
  { id: "AMB-1081", case: "A10892", patient: "Male, 45 Yrs", cond: "Road Traffic Accident", priority: "High Priority", loc: "Sector 19, Vashi", eta: 12, status: "New" },
  { id: "AMB-1082", case: "A10893", patient: "Female, 28 Yrs", cond: "Polytrauma", priority: "High Priority", loc: "Kharghar", eta: 18, status: "In Progress" },
  { id: "AMB-1083", case: "A10894", patient: "Female, 62 Yrs", cond: "Stroke (Suspected)", priority: "Medium", loc: "CBD Belapur", eta: 24, status: "New" },
  { id: "AMB-1084", case: "A10895", patient: "Female, 34 Yrs", cond: "Fall Injury", priority: "Medium", loc: "Kamothe", eta: 28, status: "Arriving Soon" },
  { id: "AMB-1085", case: "A10896", patient: "Male, 71 Yrs", cond: "Breathing Difficulty", priority: "High Priority", loc: "Panvel", eta: 31, status: "New" },
];

export const AMBULANCES = [
  { sr: 1, no: "AMB-108-4452", patient: "Ramesh Patil, 56 yrs", sub: "Male", emergency: "Critical", condition: "Chest Pain (Suspected MI)", eta: "8 min", dept: "Cardiology", status: "Incoming" },
  { sr: 2, no: "AMB-108-4453", patient: "Sneha More, 28 yrs", sub: "Female", emergency: "High", condition: "Road Traffic Accident (Multiple Trauma)", eta: "12 min", dept: "Trauma / ER", status: "In Transit" },
  { sr: 3, no: "AMB-108-4454", patient: "Vijay Kulkarni, 64 yrs", sub: "Male", emergency: "High", condition: "Breathing Difficulty (COPD Suspected)", eta: "18 min", dept: "Pulmonology", status: "In Transit" },
  { sr: 4, no: "AMB-108-4455", patient: "Aarav Deshmukh, 8 yrs", sub: "Male", emergency: "Medium", condition: "High Fever (Sepsis Suspected)", eta: "22 min", dept: "Pediatrics", status: "Accepted" },
  { sr: 5, no: "AMB-108-4456", patient: "Meera Iyer, 72 yrs", sub: "Female", emergency: "Medium", condition: "Hip Pain", eta: "25 min", dept: "Orthopedics", status: "Accepted" },
];

export const DEPTS = [
  { code: "ER", name: "Emergency (ER)", total: 40, occ: 32, avail: 8 },
  { code: "ICU", name: "Intensive Care Unit (ICU)", total: 60, occ: 48, avail: 12 },
  { code: "HDU", name: "High Dependency Unit (HDU)", total: 30, occ: 18, avail: 12 },
  { code: "GW", name: "General Ward", total: 100, occ: 62, avail: 38 },
  { code: "OT", name: "Operation Theatre (OT)", total: 10, occ: 8, avail: 2 },
  { code: "ISO", name: "Isolation", total: 10, occ: 4, avail: 6 },
];

export const ACTIVITY: [string, string][] = [
  ["04:20 PM", "Patient handover completed — Case ID: A10887"],
  ["04:05 PM", "Ambulance en route — Case ID: A10892 (ETA: 12 min)"],
  ["03:58 PM", "ER bed reserved — Case ID: A10893"],
  ["03:45 PM", "Care team activated — Case ID: A10904"],
];

export const TRIPS = [
  { id: "AAMB-12480", amb: "HH12AB1080", patient: "Ramesh Patil", ag: "56 / M", pickup: "Vashi, Navi Mumbai", pt: "08:10 AM", at: "08:24 AM", dest: "Vashi", status: "Completed" },
  { id: "AAMB-12467", amb: "HH12AB1074", patient: "Sunita More", ag: "42 / F", pickup: "Panvel", pt: "11:05 AM", at: "11:34 AM", dest: "Panvel", status: "Completed" },
  { id: "AAMB-12456", amb: "HH12AB1072", patient: "Ajay Yadav", ag: "34 / M", pickup: "Kharghar", pt: "09:22 AM", at: "09:50 AM", dest: "Kharghar", status: "Admitted" },
  { id: "AAMB-12455", amb: "HH12AB1068", patient: "Meena Shah", ag: "63 / F", pickup: "Belapur", pt: "10:00 AM", at: "10:28 AM", dest: "Belapur", status: "Completed" },
  { id: "AAMB-12454", amb: "HH12AB1066", patient: "Vikram Desai", ag: "39 / M", pickup: "Airoli", pt: "11:42 AM", at: "12:10 PM", dest: "Airoli", status: "In Progress" },
  { id: "AAMB-12453", amb: "HH12AB1058", patient: "Priya Naik", ag: "29 / F", pickup: "Taloja", pt: "10:30 AM", at: "10:58 AM", dest: "Taloja", status: "Delayed" },
  { id: "AAMB-12451", amb: "HH12AB1050", patient: "Suresh Kale", ag: "71 / M", pickup: "Ghansoli", pt: "09:00 AM", at: "09:34 AM", dest: "Ghansoli", status: "Completed" },
  { id: "AAMB-12449", amb: "HH12AB1042", patient: "Neha Joshi", ag: "27 / F", pickup: "Vashi", pt: "08:15 AM", at: "08:41 AM", dest: "Vashi", status: "Cancelled" },
];

export const PATIENTS = {
  admitted: [
    { name: "Ramesh Patil", id: "HP12345678", age: "56 / M", ward: "ICU – Bed 12", doc: "Dr. Priya Sharma", on: "26 Nov 2026, 01:36 PM", status: "Admitted" },
    { name: "Sunita More", id: "HP12345679", age: "42 / F", ward: "GW – Bed 07", doc: "Dr. Amit Desai", on: "26 Nov 2026, 11:05 AM", status: "Admitted" },
    { name: "Kabir Rao", id: "HP12345680", age: "35 / M", ward: "ER – Bed 04", doc: "Dr. Neha Verma", on: "26 Nov 2026, 10:20 AM", status: "Admitted" },
  ],
  active: [
    { name: "Vijay Joshi", id: "HP12345690", age: "61 / M", ward: "ER – Bed 02", doc: "Dr. Kartik Iyer", on: "26 Nov 2026, 12:30 PM", status: "Under Observation" },
    { name: "Ajay Yadav", id: "HP12345691", age: "34 / M", ward: "HDU – Bed 05", doc: "Dr. Amit Desai", on: "26 Nov 2026, 09:50 AM", status: "In Treatment" },
  ],
  discharged: [
    { name: "Anil Kumar", id: "HP12345601", age: "48 / M", ward: "GW – Bed 11", doc: "Dr. Neha Verma", on: "25 Nov 2026, 04:10 PM", status: "Discharged" },
    { name: "Saraswathi N.", id: "HP12345602", age: "66 / F", ward: "ICU – Bed 03", doc: "Dr. Priya Sharma", on: "25 Nov 2026, 01:20 PM", status: "Discharged" },
  ],
};

export const STAFF = [
  { id: "EMP001", name: "Dr. Priya Sharma", role: "Doctor", dept: "Emergency (ER)", phone: "+91 98765 43210", email: "priya.sharma@aambu.org", avail: "Available", status: "Active" },
  { id: "EMP002", name: "Dr. Amit Desai", role: "Doctor", dept: "ICU", phone: "+91 98765 43211", email: "amit.desai@aambu.org", avail: "On Duty", status: "Active" },
  { id: "EMP003", name: "Nurse Kavita More", role: "Nurse", dept: "Emergency (ER)", phone: "+91 98876 54321", email: "kavita.more@aambu.org", avail: "Available", status: "Active" },
  { id: "EMP004", name: "Rahul Jadhav", role: "Paramedic", dept: "Trauma Care", phone: "+91 90045 67890", email: "rahul.jadhav@aambu.org", avail: "On Duty", status: "Active" },
  { id: "EMP005", name: "Sneha Kulkarni", role: "Coordinator", dept: "Operations", phone: "+91 98901 23456", email: "sneha.kulkarni@aambu.org", avail: "Away", status: "Inactive" },
];

export const NOTIFS = [
  { type: "Emergency", icon: "emergency", tone: "var(--emergency)", t: "Incoming 108 Emergency — Pre-Alert", d: "Case ID: AMB-108-4452 | 56-year-old male, RTA | ETA: 8 min", time: "11:40 AM", state: "New" },
  { type: "Patient", icon: "ambulance", tone: "var(--info)", t: "Ambulance En Route", d: "Ambulance 108-4453 is en route to your hospital. Live tracking available.", time: "11:36 AM", state: "New" },
  { type: "Patient", icon: "beds", tone: "var(--success)", t: "Bed Reservation Confirmed", d: "ICU – Bed 12 reserved for patient Ramesh Patil.", time: "11:30 AM", state: "Read" },
  { type: "Patient", icon: "care_team", tone: "var(--teal)", t: "Care Team Activated", d: "Trauma Care team has been alerted and is en route to the ER.", time: "11:28 AM", state: "Read" },
  { type: "Patient", icon: "patient", tone: "var(--success)", t: "Patient Admitted", d: "Ramesh Patil admitted to ICU – Bed 12. Hospital record created.", time: "10:52 AM", state: "Read" },
  { type: "System", icon: "settings", tone: "var(--muted)", t: "System Update", d: "AAMBU Portal v1.4.0 is now live with performance improvements.", time: "10:30 AM", state: "Read" },
  { type: "Announcement", icon: "meetings", tone: "var(--warning)", t: "Training Session — Today", d: "Online training on “Emergency Workflow & Handover” at 4:00 PM.", time: "09:45 AM", state: "Read" },
  { type: "Patient", icon: "beds", tone: "var(--success)", t: "Bed Released", d: "ICU Bed ICU-03 has been released and is now available.", time: "09:10 AM", state: "Read" },
];

export const MEETINGS = [
  { id: "MTG-4472", title: "ER & ICU Capacity Review", date: "30 Nov 2026", time: "03:00 PM – 04:00 PM", people: 4, tag: "Today" },
  { id: "MTG-4473", title: "Weekly Patient Flow & Bed Utilization", date: "01 Dec 2026", time: "11:00 AM – 12:00 PM", people: 6, tag: "Tomorrow" },
  { id: "MTG-4474", title: "Ambulance Handover Process Review", date: "02 Dec 2026", time: "02:00 PM – 03:00 PM", people: 5, tag: "" },
  { id: "MTG-4475", title: "Hospital–108 Coordination Meeting", date: "03 Dec 2026", time: "10:00 AM – 11:00 AM", people: 7, tag: "" },
];
export const CALLS = [
  { date: "30 Nov 2026", time: "02:15 PM", type: "Video Call", who: "Dr. Amit Desai, ICU Team, Dr. Akash More", dur: "08 min 24 sec", status: "Completed" },
  { date: "30 Nov 2026", time: "11:40 AM", type: "Audio Call", who: "Paramedic – Ambulance 108", dur: "04 min 26 sec", status: "Completed" },
  { date: "29 Nov 2026", time: "04:32 PM", type: "Video Call", who: "Dr. Amit Desai, Ambulance A-179", dur: "05 min 10 sec", status: "Completed" },
  { date: "29 Nov 2026", time: "10:10 AM", type: "Audio Call", who: "Ambulance Control Room", dur: "—", status: "Missed" },
];
export const TICKETS = [
  { id: "SUP-10456", sub: "Unable to update bed status", cat: "Technical", pri: "High", status: "In Progress", on: "27 Nov 2026" },
  { id: "SUP-10388", sub: "Add new staff account", cat: "User Management", pri: "Medium", status: "Resolved", on: "24 Nov 2026" },
  { id: "SUP-10302", sub: "Report not generating", cat: "Reports", pri: "Medium", status: "Resolved", on: "21 Nov 2026" },
  { id: "SUP-10276", sub: "Login issue for staff", cat: "Account", pri: "High", status: "Resolved", on: "19 Nov 2026" },
];
export const TEAMS = [
  { n: "Emergency (ER) Team", s: "Activated" }, { n: "Cardiology Support", s: "Activated" }, { n: "ICU Team", s: "Pending" }, { n: "Anesthesia Team", s: "Pending" }, { n: "Nursing Team", s: "Activated" },
];
export const HOSPITAL_TYPES = ["Select hospital type", "Government", "Private", "Multi-Specialty", "Trauma Centre", "Clinic / Nursing Home"];
export const STATES = ["Select state", "Maharashtra", "Gujarat", "Karnataka", "Tamil Nadu", "Delhi", "Uttar Pradesh", "Rajasthan"];
