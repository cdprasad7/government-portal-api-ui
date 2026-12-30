/* Navigation and page headings. All records come from the API: see lib/gov-data.ts. */

export type GovNav = { label: string; icon: string; color: string; href?: string; children?: { label: string; href: string }[] };
/* Screens only a government_admin can use; the backend refuses them for officers. */
export const ADMIN_ONLY = ["/hospitals-add", "/ambulances-add", "/staff-add", "/report-config", "/audit-logs", "/access-logs"];

export const GOV_NAV: GovNav[] = [
  { label: "Dashboard", icon: "dashboard", color: "#017E7E", href: "/dashboard" },
  { label: "Emergency Operations", icon: "emergency", color: "#D92D3B", children: [
    { label: "Live Operations", href: "/live-operations" },
    { label: "Emergency Incidents", href: "/incidents" },
    { label: "Create Incident", href: "/create-incident" },
    { label: "Alerts & Notifications", href: "/alerts" },
  ] },
  { label: "Hospitals", icon: "hospital", color: "#017E7E", children: [
    { label: "Capacity Dashboard", href: "/hospital-capacity" },
    { label: "Registered Hospitals", href: "/hospitals" },
    { label: "Add New Hospital", href: "/hospitals-add" },
    { label: "Hospital Approvals", href: "/hospital-approvals" },
  ] },
  { label: "Ambulance Fleet", icon: "ambulance", color: "#B36B00", children: [
    { label: "Fleet Status & Map", href: "/fleet-map" },
    { label: "Ambulance Registrations", href: "/ambulances" },
    { label: "Add New Ambulance", href: "/ambulances-add" },
    { label: "Ambulance Approvals", href: "/ambulance-approvals" },
    { label: "Driver Approvals", href: "/driver-approvals" },
    { label: "Driver Overview", href: "/driver-overview" },
    { label: "Driver Attendance", href: "/driver-attendance" },
    { label: "Driver Performance", href: "/driver-performance" },
  ] },
  { label: "Analytics & Reports", icon: "analytics", color: "#7A52DB", children: [
    { label: "Analytics Dashboard", href: "/analytics" },
    { label: "Reports & Export", href: "/reports" },
    { label: "Report Configuration", href: "/report-config" },
  ] },
  { label: "Staff Management", icon: "care_team", color: "#017E7E", children: [
    { label: "Government Administration", href: "/government-admin" },
    { label: "Government Staff", href: "/staff" },
    { label: "Add Government Staff", href: "/staff-add" },
    { label: "Roles & Permissions", href: "/roles-permissions" },
  ] },
  { label: "Settings", icon: "settings", color: "#5F6F84", children: [
    { label: "Profile & Application", href: "/profile-settings" },
    { label: "System Settings", href: "/system-settings" },
    { label: "Audit Logs", href: "/audit-logs" },
    { label: "Access Logs", href: "/access-logs" },
  ] },
];

/* slug: [title, description, icon] */
export const PAGES: Record<string, [string, string, string]> = {
  "live-operations": ["Live Emergency Operations", "Real-time view of emergency incidents, ambulance dispatch and response status across the state.", "emergency"],
  incidents: ["Emergency Incident List", "View, filter and manage all emergency incidents across the state.", "emergency"],
  "incident-details": ["Incident Details", "Location, patient and response details for one incident.", "records"],
  "create-incident": ["Create Incident", "Register a new emergency incident. The 108 control room assigns the ambulance.", "add"],
  alerts: ["Alerts and Notifications", "Items that need action now, and messages from the AAMBU system.", "notifications"],
  "hospital-capacity": ["Hospital Capacity Dashboard", "General and ICU beds reported by hospitals in the network.", "hospital"],
  hospitals: ["Registered Hospitals", "List of all registered hospitals under AAMBU emergency network.", "hospital"],
  "hospitals-add": ["Add New Hospital", "Register and onboard a new hospital into the AAMBU emergency network.", "add"],
  "hospital-details": ["Hospital Details & Key Departments", "Contact details, licence, capacity and beds for one hospital.", "hospital"],
  "hospital-registration": ["Hospital Registration Details and Documents", "Application details and documents submitted by the hospital.", "records"],
  "hospital-approvals": ["Hospital Approvals", "Review, verify and approve hospital registration applications.", "hospital"],
  "fleet-map": ["Ambulance Fleet Status and Map", "Real-time monitoring of ambulance fleet, location, availability and deployment across the state.", "ambulance"],
  "ambulance-tracking": ["Ambulance Details and Live Tracking", "Latest position, current trip, vehicle details and health checks.", "gps"],
  ambulances: ["Ambulance Registrations", "View and manage all registered ambulances under AAMBU 108.", "ambulance"],
  "ambulances-add": ["Add New Ambulance", "Register a new ambulance into the AAMBU emergency network.", "add"],
  "ambulance-registration": ["Ambulance Registration Details & Documents", "Application details and documents submitted for the vehicle.", "records"],
  "ambulance-approvals": ["Ambulance Approvals", "Review ambulance applications before vehicles join the fleet.", "ambulance"],
  "driver-approvals": ["Driver Approvals", "Review driver applications before they can accept trips.", "care_team"],
  "driver-registration": ["Driver Application", "Application details and documents submitted by the driver.", "records"],
  "driver-overview": ["Driver Overview", "Drivers linked to a vehicle, a trip or an account, with their duty status.", "care_team"],
  "driver-attendance": ["Driver Attendance", "Track driver check-in, check-out and shift attendance across all ambulance operations.", "meetings"],
  "driver-performance": ["Driver Performance Dashboard", "Trips and duty hours for each driver.", "care_team"],
  "driver-details": ["Driver Details & Monitoring", "Profile, assigned vehicle, trips and attendance for one driver.", "care_team"],
  analytics: ["Analytics Dashboard", "Incident volume, type, status and workload for the selected period.", "analytics"],
  reports: ["Reports and Export Module", "Reports saved on the AAMBU server.", "reports"],
  "report-config": ["Report Configuration and Filters", "Choose the period and district to cover.", "reports"],
  "report-preview": ["Generated Report Preview", "Incidents covered by this report. Export the table as CSV, Excel or PDF.", "records"],
  "government-admin": ["Government Administration and Departments", "Departments, roles and districts in the AAMBU network.", "care_team"],
  staff: ["Government Staff Management", "Accounts visible to you, with their roles, departments and status.", "care_team"],
  "staff-add": ["Add Government Staff", "Create an account. A temporary password is shown once, after saving.", "add"],
  "roles-permissions": ["Roles and Permissions", "Roles set up on the AAMBU server and the permissions they hold.", "security"],
  "profile-settings": ["Profile and Application Settings", "Your contact details and password.", "settings"],
  "system-settings": ["System Settings", "Configuration stored on the AAMBU server.", "settings"],
  "audit-logs": ["Audit Logs", "Recorded changes and key actions across AAMBU.", "records"],
  "access-logs": ["Access Logs", "Recorded account and system access events.", "security"],
  search: ["Search Results", "Matching incidents, hospitals and ambulances.", "search"],
};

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

