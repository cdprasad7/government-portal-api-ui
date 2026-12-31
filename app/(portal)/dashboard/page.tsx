"use client";
import { useLang } from "@/components/i18n";
import Link from "next/link";
import { AttentionList } from "@/components/attention-list";
import { PageArt } from "@/components/art";
import { Empty, Loaded, Split, Stats } from "@/components/gov-bits";
import { GovMap } from "@/components/gov-map";
import { useSession } from "@/components/gov-session";
import { loadTrips, tripHref } from "@/components/screens/operations";
import { Bar, Btn, Card, DataTable, Icon, PageHead } from "@/components/ui";
import { capacity, count, day, gov, isApproved, isOpen, label, mapPoints, useLoad } from "@/lib/gov-data";

const QUICK = [["emergency", "Create Incident", "/create-incident", "red"], ["hospital", "Hospital Approvals", "/hospital-approvals", "teal"], ["ambulance", "Fleet Map", "/fleet-map", "blue"], ["analytics", "View Reports", "/reports", "purple"]];
const num = (n: number) => n.toLocaleString("en-IN");
const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;

export default function Dashboard() {
  const { tr, format } = useLang();
  const { alerts, alertsError, me } = useSession();
  const q = useLoad(async () => {
    const [t, fleet, hospitals] = await Promise.all([loadTrips(), gov.fleet(), gov.hospitals()]);
    return { ...t, fleet, hospitals: hospitals.filter(isApproved), points: await mapPoints(t.trips, fleet), at: new Date() };
  }, "", 30);
  return (
    <>
      <PageHead title={me?.role === "government_officer" ? "District Dashboard" : "State Government Dashboard"} sub="Live overview of emergency response, ambulance fleet and hospital readiness" icon="dashboard"
        actions={q.data && <span className="pill">Updated {q.data.at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</span>} />
      <Loaded q={q}>{({ trips, cols, fleet, hospitals, points }) => {
        const today = trips.filter((t) => day(t.created_at) === day(new Date())).length;
        const open = trips.filter(isOpen).length; const ready = fleet.filter((a) => a.status === "available").length;
        const beds = capacity(hospitals, "beds"), icu = capacity(hospitals, "icu");
        const short = cols.filter((c) => ["Case ID", "Type", "Location", "Status", "Ambulance"].includes(c.h));
        return (
          <>
            <div className="grid g2">
              <section className="feature">
                <div>
                  <span className="chip tone-red"><Icon name="emergency" size={14} />108 Emergency</span>
                  <h2>{format("{n} incidents reported today", { n: num(today) }, `${plural(today, "incident")} reported today`)}</h2>
                  <p>{format("{n} open incidents", { n: num(open) }, `${plural(open, "open incident")} across all days`)}</p>
                  <Btn variant="danger" href="/live-operations">{tr("Live Operations")}</Btn>
                </div>
                <PageArt icon="ambulance" />
              </section>
              <section className="feature">
                <div>
                  <span className="chip tone-teal"><Icon name="beds" size={14} />{tr("Hospital Readiness")}</span>
                  <h2>{beds.reporting ? format("{n} beds available", { n: num(beds.free) }, `${plural(beds.free, "bed")} available`) : tr("No bed figures reported yet")}</h2>
                  <p>{icu.reporting ? format("{n} ICU beds available", { n: num(icu.free) }, `${plural(icu.free, "ICU bed")} available`) : tr("No ICU figures reported yet")}</p>
                  <Btn variant="primary" href="/hospital-capacity">{tr("View Capacity")}</Btn>
                </div>
                <PageArt icon="hospital" />
              </section>
            </div>
            <div className="mt"><Stats items={[
              ["emergency", num(open), tr("Open Incidents"), "red"], ["ambulance", <>{num(ready)} <small>/ {num(fleet.length)}</small></>, tr("Ambulances Available"), "teal"],
              ["hospital", num(hospitals.length), tr("Approved Hospitals"), "blue"], ["beds", beds.reporting ? num(beds.free) : "—", tr("Beds Available"), "green"], ["vitals", icu.reporting ? num(icu.free) : "—", tr("ICU Beds Available"), "purple"]]} /></div>
            <div className="grid g21 mt">
              <Card title="Live Emergency Map" icon="location" action={<Link className="link" href="/live-operations">Expand →</Link>}><GovMap height={390} points={points} /></Card>
              <div className="col" style={{ gap: "var(--gap)" }}>
                <Card title="Fleet Status" icon="ambulance" action={<Link className="link" href="/fleet-map">{tr("Details →")}</Link>}>{fleet.length ? <Split rows={count(fleet, (a) => label(a.status))} small="Vehicles" /> : <Empty icon="ambulance">No ambulances are registered yet.</Empty>}</Card>
                <Card title="Hospital Bed Availability" icon="beds" action={<Link className="link" href="/hospital-capacity">{tr("Details →")}</Link>}>
                  {beds.pct == null && icu.pct == null ? <Empty icon="beds">No hospital has reported its total beds.</Empty> : <div className="col" style={{ gap: 22 }}>
                    {beds.pct != null && <div><div className="row between"><b>All beds</b><span className="muted">{num(beds.freeOf)} of {num(beds.of)} free</span></div><Bar pct={beds.pct} color="var(--teal-l)" /></div>}
                    {icu.pct != null && <div><div className="row between"><b>ICU beds</b><span className="muted">{num(icu.freeOf)} of {num(icu.of)} free</span></div><Bar pct={icu.pct} color="var(--info)" /></div>}
                    <p className="help">From hospitals that report both total and available beds.</p>
                  </div>}
                </Card>
              </div>
            </div>
            <div className="grid g21 mt">
              <Card title="Recent Emergency Incidents" icon="records" action={<Link className="link" href="/incidents">{tr("View All →")}</Link>}>
                {trips.length ? <DataTable compact head={short.map((c) => c.h)} rows={[...trips].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5).map((t) => short.map((c) => c.h === "Case ID" ? <Link key="c" className="link" href={tripHref(t)}>{c.f!(t)}</Link> : (c.v ?? c.f!)(t)))} /> : <Empty>No incidents have been recorded yet.</Empty>}
              </Card>
              <Card title={`Needs Attention${alerts?.length ? ` (${alerts.length})` : ""}`} icon="warning" action={<Link className="link" href="/alerts">{tr("View All →")}</Link>}>
                {alerts ? <AttentionList items={alerts.slice(0, 5)} /> : <p className="muted">{alertsError || "Loading…"}</p>}
              </Card>
            </div>
          </>
        );
      }}</Loaded>
      <Card title="Quick Actions" icon="add" className="mt">
        <div className="tiles g-quick">{QUICK.map(([icon, text, href, tone]) => <Link key={text} className={`tile tone-${tone}`} href={href}><span><Icon name={icon} size={22} /></span>{text}</Link>)}</div>
      </Card>
    </>
  );
}
