"use client";
import { useParams } from "next/navigation";
import type { ComponentType } from "react";
import { Btn, Callout, PageHead } from "@/components/ui";
import { useSession } from "@/components/gov-session";
import * as admin from "@/components/screens/admin";
import * as approvals from "@/components/screens/approvals";
import * as fleet from "@/components/screens/fleet";
import * as hospitals from "@/components/screens/hospitals";
import * as ops from "@/components/screens/operations";
import * as reports from "@/components/screens/reports";
import { ADMIN_ONLY, PAGES } from "@/lib/gov";

const SCREENS: Record<string, ComponentType> = {
  "live-operations": ops.LiveOperations, incidents: ops.Incidents, "incident-details": ops.IncidentDetails, "create-incident": ops.CreateIncident, alerts: ops.Alerts, search: ops.Search,
  "hospital-capacity": hospitals.HospitalCapacity, hospitals: hospitals.Hospitals, "hospitals-add": hospitals.AddHospital, "hospital-details": hospitals.HospitalDetails,
  "hospital-approvals": approvals.HospitalApprovals, "hospital-registration": approvals.HospitalRegistration, "ambulance-approvals": approvals.AmbulanceApprovals, "ambulance-registration": approvals.AmbulanceRegistration, "driver-approvals": approvals.DriverApprovals, "driver-registration": approvals.DriverRegistration,
  "fleet-map": fleet.FleetMap, "ambulance-tracking": fleet.AmbulanceTracking, ambulances: fleet.Ambulances, "ambulances-add": fleet.AddAmbulance, "driver-overview": fleet.DriverOverview, "driver-attendance": fleet.DriverAttendance, "driver-performance": fleet.DriverPerformance, "driver-details": fleet.DriverDetails,
  analytics: reports.Analytics, reports: reports.Reports, "report-config": reports.ReportConfig, "report-preview": reports.ReportPreview,
  "government-admin": admin.GovernmentAdmin, staff: admin.StaffList, "staff-add": admin.AddStaff, "roles-permissions": admin.Roles, "profile-settings": admin.Profile, "system-settings": admin.SystemSettings, "audit-logs": admin.AuditLogs, "access-logs": admin.AccessLogs,
};
/* slug: [button, page it opens] */
const ACTIONS: Record<string, [string, string]> = {
  incidents: ["Create Incident", "/create-incident"], "live-operations": ["Create Incident", "/create-incident"], hospitals: ["Add Hospital", "/hospitals-add"],
  ambulances: ["Add Ambulance", "/ambulances-add"], staff: ["Add Staff", "/staff-add"], reports: ["New Report", "/report-config"],
};

export default function GovScreen() {
  const { slug } = useParams<{ slug: string[] }>();
  const { me, isAdmin } = useSession();
  const key = slug.join("/");
  const Screen = Object.hasOwn(SCREENS, key) ? SCREENS[key] : null;
  if (!Screen) return <PageHead title="Page not found" sub="This page does not exist in the Government Portal." icon="warning" />;
  const [title, sub, icon] = PAGES[key];
  const action = Object.hasOwn(ACTIONS, key) ? ACTIONS[key] : null;
  const adminPage = ADMIN_ONLY.includes(`/${key}`);
  return (
    <>
      <PageHead title={title} sub={sub} icon={icon} actions={action && (isAdmin || !ADMIN_ONLY.includes(action[1])) && <Btn size="sm" variant="danger" icon="add" href={action[1]}>{action[0]}</Btn>} />
      {!adminPage || isAdmin ? <Screen key={key} /> : me && <Callout tone="amber" icon="security">Only a government administrator can use this page.</Callout>}
    </>
  );
}
