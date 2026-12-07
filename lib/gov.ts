/* AAMBU 108 – Government Portal: navigation, screen definitions and demo data.
   Replace the demo rows with your API layer. */

export const TODAY = "30 Nov 2026, 12:30 PM";

export type GovNav = { label: string; icon: string; href?: string; children?: { label: string; href: string }[] };
export const GOV_NAV: GovNav[] = [
  { label: "Dashboard", icon: "dashboard", href: "/dashboard" },
  { label: "Emergency Operations", icon: "emergency", children: [
    { label: "Live Operations", href: "/live-operations" },
    { label: "Emergency Incidents", href: "/incidents" },
    { label: "Create Incident", href: "/create-incident" },
    { label: "Alerts & Notifications", href: "/alerts" },
  ] },
  { label: "Hospitals", icon: "hospital", children: [
    { label: "Capacity Dashboard", href: "/hospital-capacity" },
    { label: "Registered Hospitals", href: "/hospitals" },
    { label: "Add New Hospital", href: "/hospitals-add" },
    { label: "Hospital Approvals", href: "/hospital-approvals" },
  ] },
  { label: "Ambulance Fleet", icon: "ambulance", children: [
    { label: "Fleet Status & Map", href: "/fleet-map" },
    { label: "Ambulance Registrations", href: "/ambulances" },
    { label: "Add New Ambulance", href: "/ambulances-add" },
    { label: "Ambulance Approvals", href: "/ambulance-approvals" },
    { label: "Driver Overview", href: "/driver-overview" },
    { label: "Driver Attendance", href: "/driver-attendance" },
    { label: "Driver Performance", href: "/driver-performance" },
  ] },
  { label: "Analytics & Reports", icon: "analytics", children: [
    { label: "Analytics Dashboard", href: "/analytics" },
    { label: "Reports & Export", href: "/reports" },
    { label: "Report Configuration", href: "/report-config" },
  ] },
  { label: "Staff Management", icon: "care_team", children: [
    { label: "Government Administration", href: "/government-admin" },
    { label: "Government Staff", href: "/staff" },
    { label: "Add Government Staff", href: "/staff-add" },
    { label: "Roles & Permissions", href: "/roles-permissions" },
  ] },
  { label: "Settings", icon: "settings", children: [
    { label: "Profile & Application", href: "/profile-settings" },
    { label: "System Settings", href: "/system-settings" },
    { label: "Audit Logs", href: "/audit-logs" },
    { label: "Access Logs", href: "/access-logs" },
  ] },
];

/* ---------- screen definitions ---------- */
export type Tone = "red" | "green" | "amber" | "blue" | "teal" | "purple";
export type StatDef = [icon: string, value: string, label: string, tone: Tone, delta?: string];
export type FormField = { l: string; t?: "text" | "select" | "date" | "textarea" | "file"; o?: string[]; req?: boolean; ph?: string; span?: 2 };
export type ScreenDef = {
  slug: string; title: string; sub: string; icon: string; group: string; kind: "list" | "form" | "detail" | "analytics" | "map" | "matrix" | "preview" | "capacity" | "alerts";
  stats?: StatDef[];
  filters?: { l: string; o: string[] }[];
  table?: { head: string[]; rows: (string | number)[][]; status?: number[]; sev?: number[]; link?: string };
  sections?: { title: string; icon: string; fields: FormField[] }[];
  submit?: { label: string; popup: string };
  kv?: { title: string; icon: string; items: [string, string][] }[];
  actions?: string[];
};

const DIST = ["Kolkata", "Howrah", "Hooghly", "North 24 Parganas", "South 24 Parganas", "Nadia", "Bardhaman", "Darjeeling", "Malda", "Murshidabad"];
const F = {
  district: { l: "District", o: ["All Districts", ...DIST] },
  status: { l: "Status", o: ["All Status", "Active", "Pending", "Inactive"] },
  date: { l: "Date Range", o: ["01 Nov 2026 – 30 Nov 2026", "Last 7 days", "Last 30 days", "This quarter"] },
};

export const INCIDENTS: (string | number)[][] = [
  [1, "INC-20261130-001", "Salt Lake, Kolkata", "Medical Emergency", "Critical", "WB-108-023", "En Route", "30 Nov 2026, 10:24 AM"],
  [2, "INC-20261130-002", "Howrah", "Road Traffic Accident", "High", "WB-108-017", "At Scene", "30 Nov 2026, 10:10 AM"],
  [3, "INC-20261130-003", "Durgapur", "Trauma / Injury", "High", "WB-108-031", "Transporting", "30 Nov 2026, 09:52 AM"],
  [4, "INC-20261130-004", "Asansol", "Cardiac Emergency", "Critical", "WB-108-008", "Transporting", "30 Nov 2026, 09:40 AM"],
  [5, "INC-20261130-005", "Siliguri", "Respiratory Distress", "High", "WB-108-044", "Hospital Handover", "30 Nov 2026, 08:55 AM"],
  [6, "INC-20261130-006", "Bardhaman", "Fall / Injury", "Medium", "WB-108-029", "At Scene", "30 Nov 2026, 08:28 AM"],
  [7, "INC-20261130-007", "Malda", "Poisoning", "Medium", "WB-108-036", "En Route", "30 Nov 2026, 08:10 AM"],
  [8, "INC-20261130-008", "Kalyani", "Maternity Emergency", "High", "WB-108-012", "Hospital Handover", "30 Nov 2026, 07:56 AM"],
  [9, "INC-20261130-009", "Haldia", "Burn Injury", "High", "WB-108-041", "At Scene", "30 Nov 2026, 07:48 AM"],
  [10, "INC-20261130-010", "Krishnanagar", "Stroke", "Critical", "WB-108-019", "Transporting", "30 Nov 2026, 07:30 AM"],
];
export const HOSPITALS: (string | number)[][] = [
  ["HOS-WB-0001", "S.S.K.M. Hospital", "Kolkata", "Government", 850, 60, "Active"],
  ["HOS-WB-0002", "Medical College & Hospital", "Kolkata", "Government", 1200, 84, "Active"],
  ["HOS-WB-0003", "Howrah District Hospital", "Howrah", "Government", 420, 30, "Active"],
  ["HOS-WB-0004", "North Bengal Medical College", "Darjeeling", "Government", 780, 52, "Active"],
  ["HOS-WB-0005", "Durgapur Steel Plant Hospital", "Bardhaman", "Public Sector", 360, 24, "Pending"],
  ["HOS-WB-0006", "Sunrise Multi-Speciality Hospital", "North 24 Parganas", "Private", 250, 30, "Pending"],
  ["HOS-WB-0007", "Malda Medical College", "Malda", "Government", 600, 40, "Active"],
  ["HOS-WB-0008", "Murshidabad Medical College", "Murshidabad", "Government", 540, 36, "Inactive"],
];
export const AMBULANCES: (string | number)[][] = [
  ["AAMBU108-WB-0234", "WB 19 AB 7042", "BLS", "Kolkata", "SSKM Hospital", "Rakesh Sharma", "Available"],
  ["AAMBU108-WB-0235", "WB 02 CD 1180", "ALS", "Howrah", "Howrah District Hospital", "Arindam Sen", "On Trip"],
  ["AAMBU108-WB-0236", "WB 74 EF 3321", "BLS", "Hooghly", "Chinsurah Hospital", "Subrata Das", "On Trip"],
  ["AAMBU108-WB-0237", "WB 26 GH 9054", "ICU", "Darjeeling", "North Bengal Medical College", "Pema Sherpa", "At Hospital"],
  ["AAMBU108-WB-0238", "WB 12 JK 4408", "ALS", "Bardhaman", "Burdwan Medical College", "Sanjay Mondal", "Maintenance"],
  ["AAMBU108-WB-0239", "WB 38 LM 2271", "BLS", "Nadia", "Kalyani JNM Hospital", "Biswajit Roy", "Available"],
  ["AAMBU108-WB-0240", "WB 44 NP 6612", "BLS", "Malda", "Malda Medical College", "Imran Sheikh", "On Trip"],
];
export const DRIVERS: (string | number)[][] = [
  ["DRV-00428", "Rakesh Sharma", "AAMBU108-WB-0234", "Kolkata", "On Duty", "4.2 min", "98%"],
  ["DRV-00429", "Arindam Sen", "AAMBU108-WB-0235", "Howrah", "On Duty", "5.0 min", "96%"],
  ["DRV-00430", "Subrata Das", "AAMBU108-WB-0236", "Hooghly", "On Duty", "6.1 min", "93%"],
  ["DRV-00431", "Pema Sherpa", "AAMBU108-WB-0237", "Darjeeling", "Available", "7.4 min", "95%"],
  ["DRV-00432", "Sanjay Mondal", "AAMBU108-WB-0238", "Bardhaman", "Off Duty", "5.8 min", "91%"],
  ["DRV-00433", "Biswajit Roy", "AAMBU108-WB-0239", "Nadia", "On Duty", "4.9 min", "97%"],
];
export const STAFF: (string | number)[][] = [
  ["GS-1001", "Dr. Tanmay Bhoir", "Health & Family Welfare Dept.", "Administrator", "tanmay.bhoir@aambu.org", "Active"],
  ["GS-1002", "Arindam Sen", "Emergency Medical Services", "Department Manager", "arindam.sen@wb.gov.in", "Active"],
  ["GS-1003", "Priti Das", "Health & Family Welfare Dept.", "Officer", "priti.das@wb.gov.in", "Active"],
  ["GS-1004", "Souvik Roy", "Emergency Medical Services", "Analyst", "souvik.roy@wb.gov.in", "Pending"],
  ["GS-1005", "Ananya Ghosh", "District Administration", "Officer", "ananya.ghosh@wb.gov.in", "Active"],
  ["GS-1006", "Rahul Banerjee", "Finance Department", "Auditor", "rahul.b@wb.gov.in", "Inactive"],
];
export const LOGS: (string | number)[][] = [
  ["30 Nov 2026, 12:18 PM", "Govt. Admin", "Login", "Authentication", "10.20.4.11", "Success"],
  ["30 Nov 2026, 12:05 PM", "Arindam Sen", "Approved ambulance AAMBU108-WB-0236", "Ambulance", "10.20.4.37", "Success"],
  ["30 Nov 2026, 11:42 AM", "Priti Das", "Exported emergency response report", "Reports", "10.20.5.14", "Success"],
  ["30 Nov 2026, 11:20 AM", "Souvik Roy", "Changed role permissions", "Roles", "10.20.5.52", "Success"],
  ["30 Nov 2026, 10:58 AM", "Unknown", "Login attempt", "Authentication", "103.84.22.9", "Failed"],
  ["30 Nov 2026, 10:31 AM", "Ananya Ghosh", "Updated hospital S.S.K.M.", "Hospital", "10.20.4.90", "Success"],
];
export const APPROVALS_H: (string | number)[][] = [
  ["APP-H-0048", "Sunrise Multi-Speciality Hospital", "Navi Mumbai Rd, Kolkata", "250", "26 Nov 2026", "Pending Verification"],
  ["APP-H-0047", "Lotus Care Hospital", "Siliguri", "120", "25 Nov 2026", "Under Review"],
  ["APP-H-0046", "Apex Trauma Centre", "Howrah", "180", "24 Nov 2026", "Approved"],
  ["APP-H-0045", "Greenview Nursing Home", "Nadia", "60", "22 Nov 2026", "Rejected"],
  ["APP-H-0044", "City Heart Institute", "Kolkata", "200", "20 Nov 2026", "Approved"],
];
export const APPROVALS_A: (string | number)[][] = [
  ["APP-A-0138", "WB 19 AB 7042", "BLS", "Zila Swasthya Samiti", "Kolkata", "Pending Verification"],
  ["APP-A-0137", "WB 02 CD 1180", "ALS", "Red Cross Society", "Howrah", "Under Review"],
  ["APP-A-0136", "WB 74 EF 3321", "BLS", "Chinsurah Hospital", "Hooghly", "Approved"],
  ["APP-A-0135", "WB 26 GH 9054", "ICU", "NB Medical College", "Darjeeling", "Approved"],
  ["APP-A-0134", "WB 12 JK 4408", "ALS", "Private Operator", "Bardhaman", "Rejected"],
];

const HOSP_FORM = [
  { title: "Basic Information", icon: "hospital", fields: [
    { l: "Hospital Name", req: true, ph: "Enter hospital name" }, { l: "Hospital Type", t: "select", req: true, o: ["Government", "Private", "Public Sector", "Trust / NGO"] },
    { l: "Facility Type", t: "select", o: ["Multi-Speciality", "Super-Speciality", "District Hospital", "Trauma Centre"] }, { l: "Registration Number", req: true, ph: "e.g. WB/HOS/2026/0001" },
  ] as FormField[] },
  { title: "Location & Contact", icon: "location", fields: [
    { l: "District", t: "select", req: true, o: DIST }, { l: "Pincode", ph: "6-digit pincode" },
    { l: "Address", t: "textarea", span: 2, ph: "Full address" }, { l: "Contact Number", req: true, ph: "+91" }, { l: "Email ID", req: true, ph: "name@hospital.in" },
  ] as FormField[] },
  { title: "Capacity & Services", icon: "beds", fields: [
    { l: "Total Bed Capacity", ph: "e.g. 250" }, { l: "ICU Beds", ph: "e.g. 30" }, { l: "Emergency (24×7)", t: "select", o: ["Yes", "No"] }, { l: "Ambulance Bay", t: "select", o: ["Available", "Not Available"] },
  ] as FormField[] },
  { title: "Documents", icon: "records", fields: [
    { l: "Registration Certificate", t: "file" }, { l: "Fire Safety Certificate", t: "file" },
  ] as FormField[] },
];

export const SCREENS: ScreenDef[] = [
  { slug: "live-operations", title: "Live Emergency Operations", sub: "Real-time view of emergency incidents, ambulance dispatch and response status across the state.", icon: "emergency", group: "Emergency Operations", kind: "map",
    stats: [["emergency", "326", "Active Incidents", "red", "▲ 12%"], ["ambulance", "184", "Ambulances On Duty", "teal"], ["gps", "78", "On Trip", "blue"], ["hospital", "12", "At Hospital", "purple"], ["success", "4.8 min", "Avg Response Time", "green"]],
    filters: [F.district, { l: "Severity", o: ["All Severity", "Critical", "High", "Medium", "Low"] }, { l: "Status", o: ["All Status", "En Route", "At Scene", "Transporting"] }],
    table: { head: ["Incident ID", "Location", "Incident Type", "Severity", "Ambulance", "Status"], rows: INCIDENTS.slice(0, 6).map((r) => [r[1], r[2], r[3], r[4], r[5], r[6]]), status: [5], sev: [3] } },
  { slug: "incidents", title: "Emergency Incident List", sub: "View, filter and manage all emergency incidents across the state.", icon: "emergency", group: "Emergency Operations", kind: "list",
    filters: [{ l: "Search Incident", o: [] }, F.date, { l: "Status", o: ["All Status", "En Route", "At Scene", "Transporting", "Hospital Handover"] }, { l: "Severity", o: ["All Severity", "Critical", "High", "Medium", "Low"] }],
    table: { head: ["#", "Incident ID", "Location", "Incident Type", "Severity", "Assigned Ambulance", "Status", "Reported Time", "Actions"], rows: INCIDENTS.map((r) => [...r, "view"]), status: [6], sev: [4], link: "/incident-details" } },
  { slug: "incident-details", title: "Incident Details", sub: "View complete details, response status and actions for the emergency incident.", icon: "records", group: "Emergency Operations", kind: "detail",
    kv: [
      { title: "Incident Summary", icon: "records", items: [["Incident ID", "AAMBU108-2026-014572"], ["Date & Time", "30 Nov 2026, 11:42 AM"], ["Emergency Type", "Medical Emergency – Cardiac"], ["Severity", "Critical"], ["Status", "En Route"]] },
      { title: "Caller & Patient", icon: "patient", items: [["Caller Name", "Sourav Mukherjee"], ["Phone", "+91 98300 12345"], ["Patient", "Male, 56 yrs"], ["Condition", "Chest pain, breathlessness"]] },
      { title: "Location", icon: "location", items: [["Address", "Sector V, Salt Lake, Kolkata"], ["District", "Kolkata"], ["Coordinates", "22.5726° N, 88.4343° E"], ["Distance", "4.6 km"]] },
      { title: "Ambulance & Hospital", icon: "ambulance", items: [["Ambulance", "WB-108-023 (ALS)"], ["Driver", "Rakesh Sharma"], ["ETA", "6 minutes"], ["Destination", "S.S.K.M. Hospital"]] },
    ], actions: ["Reassign Ambulance", "Escalate", "Export Details"] },
  { slug: "create-incident", title: "Create Incident", sub: "Register a new emergency incident and dispatch ambulance for immediate response.", icon: "add", group: "Emergency Operations", kind: "form",
    sections: [
      { title: "Caller Information", icon: "patient", fields: [{ l: "Caller Name", req: true }, { l: "Caller Phone", req: true, ph: "+91" }, { l: "Relation to Patient", t: "select", o: ["Self", "Family", "Bystander", "Police"] }, { l: "Language", t: "select", o: ["Bengali", "Hindi", "English", "Nepali"] }] },
      { title: "Incident Details", icon: "emergency", fields: [{ l: "Emergency Type", t: "select", req: true, o: ["Medical Emergency", "Road Accident", "Cardiac", "Maternity", "Burn", "Poisoning", "Stroke"] }, { l: "Severity", t: "select", req: true, o: ["Critical", "High", "Medium", "Low"] }, { l: "Patient Count", ph: "1" }, { l: "Patient Age / Gender", ph: "e.g. 56 / Male" }, { l: "Description", t: "textarea", span: 2 }] },
      { title: "Location", icon: "location", fields: [{ l: "District", t: "select", req: true, o: DIST }, { l: "Landmark", ph: "Nearby landmark" }, { l: "Address", t: "textarea", span: 2 }] },
    ], submit: { label: "Create & Dispatch", popup: "critical" } },
  { slug: "alerts", title: "Alerts and Notifications", sub: "Real-time alerts, system notifications and important updates.", icon: "notifications", group: "Emergency Operations", kind: "alerts",
    stats: [["warning", "3", "Critical Alerts", "red"], ["notifications", "8", "Warnings", "amber"], ["success", "21", "Resolved Today", "green"], ["email", "46", "Total Notifications", "blue"]] },
  { slug: "hospital-capacity", title: "Hospital Capacity Dashboard", sub: "General & ICU Bed Availability across the state", icon: "hospital", group: "Hospitals", kind: "capacity",
    filters: [F.district, { l: "Hospital Type", o: ["All Hospitals", "Government", "Private"] }, { l: "Bed Type", o: ["General & ICU", "General", "ICU", "HDU"] }],
    stats: [["beds", "6,200", "Total Beds", "teal"], ["success", "4,860", "General Beds Available", "green", "78%"], ["analytics", "612", "ICU Beds Available", "blue", "73%"], ["warning", "2", "Hospitals Below ICU Threshold", "red"]] },
  { slug: "hospitals", title: "Registered Hospitals", sub: "List of all registered hospitals under AAMBU emergency network.", icon: "hospital", group: "Hospitals", kind: "list",
    stats: [["hospital", "142", "Total Registered", "teal"], ["success", "128", "Active Hospitals", "green"], ["warning", "9", "Under Verification", "amber"], ["cancel", "5", "Inactive", "red"]],
    filters: [{ l: "Search Hospital", o: [] }, F.district, { l: "Type", o: ["All Types", "Government", "Private", "Public Sector"] }, F.status],
    table: { head: ["Hospital ID", "Hospital Name", "District", "Type", "Beds", "ICU", "Status", "Actions"], rows: HOSPITALS.map((r) => [...r, "view"]), status: [6], link: "/hospital-details" } },
  { slug: "hospitals-add", title: "Add New Hospital", sub: "Register and onboard a new hospital into the AAMBU emergency network.", icon: "add", group: "Hospitals", kind: "form", sections: HOSP_FORM, submit: { label: "Register Hospital", popup: "hospital-confirm" } },
  { slug: "hospital-details", title: "Hospital Details & Key Departments", sub: "View complete hospital information, capacity and department-wise status.", icon: "hospital", group: "Hospitals", kind: "detail",
    kv: [
      { title: "Hospital Information", icon: "hospital", items: [["Name", "S.S.K.M. Hospital"], ["ID", "HOS-WB-0001"], ["Type", "Government – Super Speciality"], ["District", "Kolkata"], ["Contact", "+91 33 2204 1101"]] },
      { title: "Capacity Overview", icon: "beds", items: [["Total Beds", "850"], ["Occupied", "822 (96.7%)"], ["ICU Beds", "60"], ["ICU Available", "4 (6.7%)"]] },
      { title: "Key Departments", icon: "care_team", items: [["Emergency", "Open 24×7"], ["Cardiology", "Available"], ["Neurology", "Available"], ["Trauma Centre", "Limited"]] },
      { title: "Verification", icon: "security", items: [["Registration", "Verified"], ["Fire Safety", "Valid till 2027"], ["Last Audit", "12 Oct 2026"]] },
    ], actions: ["Edit Hospital", "Export"] },
  { slug: "hospital-registration", title: "Hospital Registration Details and Documents", sub: "View complete registration information, uploaded documents and verification status.", icon: "records", group: "Hospitals", kind: "detail",
    kv: [
      { title: "Registration", icon: "records", items: [["Reference No.", "HOS-REG-000845"], ["Registered On", "26 Nov 2026"], ["Registered By", "Dr. Tanmay Bhoir"], ["Status", "Pending Verification"]] },
      { title: "Uploaded Documents", icon: "download", items: [["Registration Certificate", "Uploaded ✓"], ["Fire Safety Certificate", "Uploaded ✓"], ["NOC – Pollution Board", "Uploaded ✓"], ["Bed Licence", "Awaiting"]] },
    ], actions: ["Approve", "Reject", "Download All"] },
  { slug: "hospital-approvals", title: "Hospital Approvals", sub: "Review, verify and approve hospital registration applications.", icon: "hospital", group: "Hospitals", kind: "list",
    stats: [["records", "48", "Total Applications", "teal"], ["trip_history", "12", "Pending Verification", "amber"], ["success", "32", "Approved Hospitals", "green"], ["cancel", "4", "Rejected", "red"]],
    filters: [{ l: "Search Application", o: [] }, F.district, { l: "Status", o: ["All Status", "Pending Verification", "Under Review", "Approved", "Rejected"] }],
    table: { head: ["Application ID", "Hospital", "Location", "Beds", "Submitted", "Status", "Actions"], rows: APPROVALS_H.map((r) => [...r, "view"]), status: [5], link: "/hospital-registration" } },
  { slug: "fleet-map", title: "Ambulance Fleet Status and Map", sub: "Real-time monitoring of ambulance fleet, location, availability and deployment across the state.", icon: "ambulance", group: "Ambulance Fleet", kind: "map",
    stats: [["ambulance", "210", "Total Fleet", "teal"], ["success", "86", "Available", "green"], ["gps", "78", "On Trip", "blue"], ["hospital", "12", "At Hospital", "purple"], ["settings", "8", "Maintenance", "amber"]],
    filters: [F.district, { l: "Operational Status", o: ["All", "Available", "On Trip", "At Hospital", "Maintenance"] }, { l: "Ambulance Type", o: ["All Types", "BLS", "ALS", "ICU"] }],
    table: { head: ["Ambulance ID", "Vehicle No.", "Type", "District", "Base Hospital", "Driver", "Status"], rows: AMBULANCES, status: [6] } },
  { slug: "ambulance-tracking", title: "Ambulance Details and Live Tracking", sub: "Real-time location, vehicle status and operational details.", icon: "gps", group: "Ambulance Fleet", kind: "detail",
    kv: [
      { title: "Vehicle Information", icon: "ambulance", items: [["Ambulance ID", "AAMBU108-WB-0234"], ["Vehicle No.", "WB 19 AB 7042"], ["Type", "BLS (Basic Life Support)"], ["Operator", "Zila Swasthya Samiti"]] },
      { title: "Live Status", icon: "gps", items: [["Status", "On Trip"], ["Speed", "48 km/h"], ["Last Updated", "30 Nov 2026, 12:29 PM"], ["Current Incident", "INC-20261130-001"]] },
      { title: "Crew", icon: "care_team", items: [["Driver", "Rakesh Sharma"], ["EMT", "Mousumi Paul"], ["Contact", "+91 98300 44221"]] },
    ], actions: ["Back to Fleet", "Contact Driver"] },
  { slug: "ambulances", title: "Ambulance Registrations", sub: "View and manage all registered ambulances under AAMBU 108.", icon: "ambulance", group: "Ambulance Fleet", kind: "list",
    stats: [["ambulance", "210", "Total Registered", "teal"], ["success", "184", "Active", "green"], ["settings", "18", "In Service", "amber"], ["cancel", "8", "Inactive", "red"]],
    filters: [{ l: "Search Ambulance", o: [] }, F.district, { l: "Type", o: ["All Types", "BLS", "ALS", "ICU"] }, F.status],
    table: { head: ["Ambulance ID", "Vehicle No.", "Type", "District", "Base Hospital", "Driver", "Status", "Actions"], rows: AMBULANCES.map((r) => [...r, "view"]), status: [6], link: "/ambulance-registration" } },
  { slug: "ambulances-add", title: "Add New Ambulance", sub: "Register a new ambulance into the AAMBU emergency network.", icon: "add", group: "Ambulance Fleet", kind: "form",
    sections: [
      { title: "Vehicle Information", icon: "ambulance", fields: [{ l: "Ambulance Number", req: true, ph: "WB 00 XX 0000" }, { l: "Vehicle Type", t: "select", req: true, o: ["BLS", "ALS", "ICU", "Neonatal"] }, { l: "Service Operator", ph: "Operator name" }, { l: "Chassis Number" }] },
      { title: "Operational Details", icon: "location", fields: [{ l: "Operating District", t: "select", o: DIST }, { l: "Base Hospital / Center", ph: "Select base" }, { l: "Operational Status", t: "select", o: ["Active", "In Service", "Inactive"] }] },
      { title: "Documents", icon: "records", fields: [{ l: "RC Book", t: "file" }, { l: "Insurance", t: "file" }, { l: "Fitness Certificate", t: "file" }] },
    ], submit: { label: "Register Ambulance", popup: "ambulance-confirm" } },
  { slug: "ambulance-registration", title: "Ambulance Registration Details & Documents", sub: "View complete registration profile, ownership, service details and uploaded documents.", icon: "records", group: "Ambulance Fleet", kind: "detail",
    kv: [
      { title: "Ambulance Registration Profile", icon: "ambulance", items: [["Registration No.", "AMB-REG-000845"], ["Vehicle No.", "WB 19 AB 7042"], ["Type", "BLS (Basic Life Support)"], ["Operating District", "Kolkata"], ["Base Hospital", "SSKM Hospital"]] },
      { title: "Documents", icon: "download", items: [["RC Book", "Verified ✓"], ["Insurance", "Verified ✓"], ["Fitness Certificate", "Verified ✓"], ["Pollution Certificate", "Pending"]] },
    ], actions: ["Edit", "Download Documents"] },
  { slug: "ambulance-approvals", title: "Ambulance Approvals", sub: "Review, verify and approve ambulance registration applications.", icon: "ambulance", group: "Ambulance Fleet", kind: "list",
    stats: [["records", "138", "Total Applications", "teal"], ["trip_history", "26", "Pending Verification", "amber"], ["success", "104", "Approved", "green"], ["cancel", "8", "Rejected", "red"]],
    filters: [{ l: "Search Application", o: [] }, F.district, { l: "Status", o: ["All Status", "Pending Verification", "Under Review", "Approved", "Rejected"] }],
    table: { head: ["Application ID", "Vehicle No.", "Type", "Operator", "District", "Status", "Actions"], rows: APPROVALS_A.map((r) => [...r, "view"]), status: [5], link: "/ambulance-registration" } },
  { slug: "driver-overview", title: "Driver Overview", sub: "Manage registered drivers, assignments, availability and duty status.", icon: "care_team", group: "Ambulance Fleet", kind: "list",
    stats: [["care_team", "245", "Total Drivers", "teal"], ["success", "168", "On Duty", "green"], ["gps", "49", "Available Now", "blue"], ["settings", "28", "Off Duty", "amber"]],
    filters: [{ l: "Search Driver", o: [] }, F.district, { l: "Duty Status", o: ["All", "On Duty", "Available", "Off Duty"] }],
    table: { head: ["Driver ID", "Name", "Ambulance", "District", "Duty", "Avg Response", "On-time", "Actions"], rows: DRIVERS.map((r) => [...r, "view"]), status: [4], link: "/driver-details" } },
  { slug: "driver-attendance", title: "Driver Attendance", sub: "Track driver check-in, check-out and shift attendance across all ambulance operations.", icon: "meetings", group: "Ambulance Fleet", kind: "list",
    stats: [["care_team", "248", "Total Drivers", "teal"], ["success", "232", "Present Today (93.5%)", "green"], ["cancel", "8", "Absent (3.2%)", "red"], ["trip_history", "8", "Late Check-in", "amber"]],
    filters: [{ l: "Search Driver", o: [] }, F.date, F.district],
    table: { head: ["Driver ID", "Name", "Shift", "Check-in", "Check-out", "Hours", "Status"], rows: [["DRV-00428", "Rakesh Sharma", "Morning", "06:02 AM", "—", "6.5", "Present"], ["DRV-00429", "Arindam Sen", "Morning", "06:15 AM", "—", "6.3", "Present"], ["DRV-00430", "Subrata Das", "Morning", "—", "—", "0", "Absent"], ["DRV-00431", "Pema Sherpa", "Night", "06:30 PM", "06:04 AM", "11.5", "Present"], ["DRV-00432", "Sanjay Mondal", "Morning", "07:12 AM", "—", "5.3", "Late"]], status: [6] } },
  { slug: "driver-performance", title: "Driver Performance Dashboard", sub: "Performance, response efficiency and operational summary of ambulance drivers.", icon: "care_team", group: "Ambulance Fleet", kind: "analytics",
    filters: [F.date, F.district, { l: "Ambulance Type", o: ["All Types", "BLS", "ALS", "ICU"] }],
    stats: [["success", "4.8 min", "Avg Response Time", "green"], ["care_team", "96%", "On-time Arrival", "teal"], ["trip_history", "11,327", "Trips Completed", "blue"], ["warning", "14", "Complaints", "amber"]],
    table: { head: ["Driver ID", "Name", "Trips", "Avg Response", "On-time", "Rating"], rows: [["DRV-00428", "Rakesh Sharma", 412, "4.2 min", "98%", "4.9"], ["DRV-00433", "Biswajit Roy", 398, "4.9 min", "97%", "4.8"], ["DRV-00429", "Arindam Sen", 380, "5.0 min", "96%", "4.8"], ["DRV-00431", "Pema Sherpa", 341, "7.4 min", "95%", "4.6"]] } },
  { slug: "driver-details", title: "Driver Details & Monitoring", sub: "View driver profile, assignment, performance and real-time status.", icon: "care_team", group: "Ambulance Fleet", kind: "detail",
    kv: [
      { title: "Profile", icon: "patient", items: [["Name", "Rakesh Sharma"], ["Driver ID", "DRV-00428"], ["Date of Birth", "14 Aug 1990 (36 Years)"], ["Gender", "Male"], ["Licence", "WB-0420-2012-0098"]] },
      { title: "Assignment", icon: "ambulance", items: [["Ambulance", "AAMBU108-WB-0234"], ["District", "Kolkata"], ["Shift", "Morning (06:00 – 14:00)"], ["Status", "On Duty"]] },
      { title: "Performance", icon: "analytics", items: [["Trips (30 days)", "412"], ["Avg Response", "4.2 min"], ["On-time Arrival", "98%"], ["Rating", "4.9 / 5"]] },
    ], actions: ["Contact", "View Trips"] },
  { slug: "analytics", title: "Analytics Dashboard", sub: "Insights on emergency operations, ambulance utilization and hospital readiness.", icon: "analytics", group: "Analytics & Reports", kind: "analytics",
    filters: [F.date, F.district],
    stats: [["emergency", "12,846", "Total Emergency Calls", "red", "▲ 8.2%"], ["ambulance", "11,327", "Ambulance Dispatches", "teal"], ["hospital", "10,985", "Hospital Transfers", "blue"], ["success", "4.8 min", "Avg Response Time", "green"]] },
  { slug: "reports", title: "Reports and Export Module", sub: "Generate, view and export operational, performance and compliance reports.", icon: "reports", group: "Analytics & Reports", kind: "list",
    stats: [["reports", "64", "Reports Generated", "teal"], ["trip_history", "6", "Scheduled", "blue"], ["download", "212", "Downloads", "green"], ["records", "9", "Templates", "purple"]],
    filters: [{ l: "Search Report", o: [] }, F.date, { l: "Report Type", o: ["All Types", "Emergency Response", "Ambulance Utilisation", "Hospital Readiness", "Driver Performance"] }],
    table: { head: ["Report ID", "Report Name", "Type", "Generated By", "Generated On", "Format", "Actions"], rows: [["RPT-0342", "Emergency Response Performance Report", "Emergency Response", "Govt. Admin", "30 Nov 2026", "PDF", "view"], ["RPT-0341", "Ambulance Utilisation – November", "Ambulance Utilisation", "Arindam Sen", "29 Nov 2026", "Excel", "view"], ["RPT-0340", "Hospital Readiness Summary", "Hospital Readiness", "Priti Das", "28 Nov 2026", "PDF", "view"], ["RPT-0339", "Driver Performance – Q3", "Driver Performance", "Govt. Admin", "25 Nov 2026", "Excel", "view"]], link: "/report-preview" } },
  { slug: "report-config", title: "Report Configuration and Filters", sub: "Configure report parameters, apply filters and generate customized reports.", icon: "reports", group: "Analytics & Reports", kind: "form",
    sections: [
      { title: "Configure Report", icon: "settings", fields: [{ l: "Report Type", t: "select", req: true, o: ["Emergency Response", "Ambulance Utilisation", "Hospital Readiness", "Driver Performance"] }, { l: "Date Range", t: "select", o: ["Last 7 days", "Last 30 days", "This quarter", "Custom"] }, { l: "District", t: "select", o: ["All Districts", ...DIST] }, { l: "Output Format", t: "select", o: ["PDF", "Excel", "CSV"] }] },
      { title: "Include Sections", icon: "records", fields: [{ l: "Summary Charts", t: "select", o: ["Yes", "No"] }, { l: "Detailed Tables", t: "select", o: ["Yes", "No"] }, { l: "Notes / Remarks", t: "textarea", span: 2 }] },
    ], submit: { label: "Generate Report", popup: "report-done" } },
  { slug: "report-preview", title: "Generated Report Preview", sub: "View, verify and export the generated report.", icon: "records", group: "Analytics & Reports", kind: "preview" },
  { slug: "government-admin", title: "Government Administration and Departments", sub: "Manage government departments, leadership and coordination for emergency medical services.", icon: "care_team", group: "Staff Management", kind: "detail",
    kv: [
      { title: "Department Overview", icon: "hospital", items: [["Department", "Health & Family Welfare"], ["Wing", "Emergency Medical Services"], ["Head", "Principal Secretary"], ["Districts Covered", "23"]] },
      { title: "Leadership", icon: "care_team", items: [["State Nodal Officer", "Dr. Tanmay Bhoir"], ["Operations Head", "Arindam Sen"], ["Finance Lead", "Rahul Banerjee"]] },
      { title: "Coordination", icon: "meetings", items: [["Police Liaison", "WB Police – Control Room"], ["Fire Services", "WB Fire & Emergency"], ["Disaster Mgmt", "WBSDMA"]] },
    ] },
  { slug: "staff", title: "Government Staff Management", sub: "Manage government staff, roles, departments and access permissions.", icon: "care_team", group: "Staff Management", kind: "list",
    stats: [["care_team", "86", "Total Staff", "teal"], ["success", "78", "Active Staff", "green"], ["trip_history", "5", "Pending Verification", "amber"], ["cancel", "3", "Inactive", "red"]],
    filters: [{ l: "Search Staff", o: [] }, { l: "Department", o: ["All Departments", "Health & Family Welfare Dept.", "Emergency Medical Services", "Finance Department"] }, { l: "Role", o: ["All Roles", "Administrator", "Department Manager", "Officer", "Analyst", "Auditor"] }],
    table: { head: ["Staff ID", "Name", "Department", "Role", "Email", "Status"], rows: STAFF, status: [5] } },
  { slug: "staff-add", title: "Add Government Staff", sub: "Register a new government staff member and assign role, department and access permissions.", icon: "add", group: "Staff Management", kind: "form",
    sections: [
      { title: "Staff Information", icon: "patient", fields: [{ l: "Full Name", req: true }, { l: "Official Email", req: true, ph: "name@wb.gov.in" }, { l: "Mobile Number", req: true, ph: "+91" }, { l: "Employee ID" }] },
      { title: "Role & Department", icon: "security", fields: [{ l: "Department", t: "select", req: true, o: ["Health & Family Welfare Dept.", "Emergency Medical Services", "Finance Department", "District Administration"] }, { l: "Role", t: "select", req: true, o: ["Administrator", "Department Manager", "Officer", "Analyst", "Auditor"] }, { l: "Module Access", t: "select", o: ["Full Access", "Read Only", "Custom"] }] },
    ], submit: { label: "Add Staff", popup: "staff-added" } },
  { slug: "roles-permissions", title: "Roles and Permissions", sub: "Manage user roles, module access and permissions across the Government Portal.", icon: "security", group: "Staff Management", kind: "matrix" },
  { slug: "profile-settings", title: "Profile and Application Settings", sub: "Manage your profile, security, notifications and application preferences.", icon: "settings", group: "Settings", kind: "form",
    sections: [
      { title: "Profile Information", icon: "patient", fields: [{ l: "Full Name", ph: "Dr. Tanmay Bhoir" }, { l: "Designation", ph: "State Nodal Officer" }, { l: "Email", ph: "tanmay.bhoir@aambu.org" }, { l: "Mobile", ph: "+91 98300 00000" }] },
      { title: "Language & Region", icon: "settings", fields: [{ l: "Language", t: "select", o: ["English", "বাংলা", "हिन्दी"] }, { l: "Time Zone", t: "select", o: ["IST (UTC+05:30)"] }] },
    ], submit: { label: "Save Changes", popup: "profile-saved" } },
  { slug: "system-settings", title: "System Settings", sub: "Configure and manage system-wide settings for the AAMBU Government Portal.", icon: "settings", group: "Settings", kind: "form",
    sections: [
      { title: "General System Configuration", icon: "settings", fields: [{ l: "Portal Name", ph: "AAMBU Government Portal" }, { l: "Default District", t: "select", o: DIST }, { l: "Session Timeout (min)", ph: "30" }, { l: "Data Refresh Interval (sec)", ph: "15" }] },
      { title: "Emergency Thresholds", icon: "emergency", fields: [{ l: "ICU Availability Alert (%)", ph: "20" }, { l: "Ambulance Availability Alert", ph: "3" }, { l: "Response Time SLA (min)", ph: "8" }] },
    ], submit: { label: "Save Settings", popup: "profile-saved" } },
  { slug: "audit-logs", title: "Audit Logs", sub: "Track and monitor all user activities, system changes and key operations across the AAMBU Government Portal.", icon: "records", group: "Settings", kind: "list",
    stats: [["logout", "236", "Login / Logout Activities", "teal"], ["care_team", "142", "User Activities", "purple"], ["security", "18", "Role & Permission Changes", "amber"], ["settings", "9", "System Changes", "blue"]],
    filters: [{ l: "Search Logs", o: [] }, F.date, { l: "Module", o: ["All Modules", "Authentication", "Ambulance", "Hospital", "Reports", "Roles"] }],
    table: { head: ["Timestamp", "User", "Activity", "Module", "IP Address", "Result"], rows: LOGS, status: [5] } },
  { slug: "access-logs", title: "Access Logs", sub: "Track user authentication, system access and critical activities across the AAMBU Government Portal.", icon: "security", group: "Settings", kind: "list",
    stats: [["success", "1,426", "Successful Logins", "green"], ["cancel", "87", "Failed Attempts", "red"], ["care_team", "64", "Active Sessions", "blue"], ["warning", "5", "Suspicious Events", "amber"]],
    filters: [{ l: "Search User / IP", o: [] }, F.date, { l: "Result", o: ["All", "Success", "Failed"] }],
    table: { head: ["Timestamp", "User", "Activity", "Module", "IP Address", "Result"], rows: LOGS, status: [5] } },
];

export const alertItems: [Tone, string, string][] = [
  ["red", "High emergency load in Kolkata zone", "12:18 PM"],
  ["amber", "ICU availability below 20% at 2 hospitals", "12:05 PM"],
  ["blue", "4 ambulances under maintenance", "11:50 AM"],
  ["red", "Ambulance availability low in North 24 Parganas", "11:32 AM"],
  ["green", "Hospital S.S.K.M. capacity updated", "11:10 AM"],
];

export const ROLE_MATRIX = {
  roles: ["Administrator", "Dept. Manager", "Officer", "Analyst", "Auditor"],
  modules: ["Dashboard", "Emergency Operations", "Hospitals", "Ambulance Fleet", "Analytics & Reports", "Staff Management", "Settings"],
  grid: [[1, 1, 1, 1, 1], [1, 1, 1, 0, 0], [1, 1, 1, 1, 0], [1, 1, 1, 0, 0], [1, 1, 0, 1, 1], [1, 1, 0, 0, 0], [1, 0, 0, 0, 1]],
};

export const bySlug = (s: string) => SCREENS.find((x) => x.slug === s);
