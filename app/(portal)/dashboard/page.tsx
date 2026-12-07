"use client";
import Link from "next/link";
import { Bar, Card, DataTable, Icon, PageHead, Stat, Status } from "@/components/ui";
import { Donut } from "@/components/charts";
import { GovMap } from "@/components/gov-map";
import { alertItems, INCIDENTS, TODAY } from "@/lib/gov";
import { useGovPopup } from "@/components/gov-popups";

const LIVE: [string, number, string][] = [["On Trip", 78, "#16A34A"], ["Available", 86, "#2563EB"], ["At Hospital", 12, "#F59E0B"], ["Maintenance", 8, "#94A3B8"]];

export default function Dashboard() {
  const { show } = useGovPopup();
  return (
    <>
      <PageHead title="State Government Dashboard" sub="Live Overview – Emergency Response, Ambulance Fleet & Hospital Readiness" icon="dashboard"
        actions={<><span className="pill">{TODAY}</span><button className="btn btn-outline btn-sm" onClick={() => show("critical")}>Preview critical alert</button></>} />
      <div className="g-stats">
        <Stat icon="emergency" value={<>326 <small className="up">▲ +12%</small></>} label="Emergency Incidents (Today)" tone="red" />
        <Stat icon="ambulance" value={<>184 <small className="of">/ 210</small></>} label="Active Ambulances" tone="teal" />
        <Stat icon="hospital" value="142" label="Registered Hospitals" tone="blue" />
        <Stat icon="beds" value="4,860" label="Total Beds Available" tone="green" />
        <Stat icon="vitals" value="612" label="ICU Beds Available" tone="purple" />
      </div>
      <div className="g-row g3">
        <Card title="Live Emergency Map" icon="location" action={<Link className="link" href="/live-operations">Expand →</Link>}><GovMap height={230} /></Card>
        <Card title="Live Status" icon="notifications">
          <div className="row" style={{ alignItems: "center", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
            <Donut size={150} stroke={26} segments={LIVE.map(([l, v, c]) => ({ v, c, l }))} center={{ big: "184", small: "Active Ambulances" }} />
            <ul className="col small" style={{ gap: 8, listStyle: "none" }}>{LIVE.map(([l, v, c]) => <li key={l} className="row between" style={{ gap: 18 }}><span><i className="dotc2" style={{ background: c }} />{l}</span><b>{String(v).padStart(2, "0")}</b></li>)}</ul>
          </div>
        </Card>
        <Card title="Hospital Capacity" icon="beds">
          <div className="col" style={{ gap: 12 }}>
            <div className="cap"><div className="row between"><b>General Beds</b><span><b>4,860</b> / 6,200</span></div><Bar pct={78} color="#16A34A" /></div>
            <div className="cap"><div className="row between"><b>ICU Beds</b><span><b>612</b> / 840</span></div><Bar pct={73} color="#2563EB" /></div>
            <Link className="link" href="/hospital-capacity">View capacity dashboard →</Link>
          </div>
        </Card>
      </div>
      <div className="g-row g2">
        <Card title="Recent Emergency Incidents" icon="records" action={<Link className="btn btn-outline-red btn-sm" href="/incidents">View All →</Link>}>
          <DataTable compact head={["Case ID", "Incident Type", "Location", "Status", "Assigned Ambulance"]} rows={INCIDENTS.slice(0, 4).map((r) => [String(r[1]).replace("INC-20261130-", "WB108-78"), r[3], r[2], <Status key="s" v={String(r[6])} />, r[5]])} />
        </Card>
        <Card title="Active Alerts (3)" icon="warning" action={<Link className="btn btn-outline-red btn-sm" href="/alerts">View All →</Link>}>
          <ul className="g-alerts">{alertItems.slice(0, 3).map(([t, m, tm]) => <li key={m} className={t}><Icon name={t === "blue" ? "success" : "warning"} size={17} /><span>{m}</span><time>{tm}</time></li>)}</ul>
        </Card>
      </div>
    </>
  );
}
