import { PageArt } from "./art";
import { Badge, Icon } from "./ui";

/* Picture of the government dashboard for the public main page. Same look as the real one, but with
   a shortened menu. Grey bars stand where live figures appear after sign-in, so no numbers are invented. */
const MENU: { title?: string; tone: string; items: [string, string][] }[] = [
  { tone: "blue", items: [["dashboard", "Dashboard"]] },
  { title: "Emergency", tone: "red", items: [["emergency", "Incidents"], ["notifications", "Alerts"]] },
  { title: "Network", tone: "teal", items: [["hospital", "Hospitals"], ["ambulance", "Ambulances"]] },
  { title: "Oversight", tone: "purple", items: [["analytics", "Reports"], ["records", "Audit Logs"]] },
];
const STATS = [["ambulance", "teal", "Available"], ["hospital", "blue", "Hospitals"], ["beds", "green", "Beds Free"], ["vitals", "purple", "ICU Free"]];
const ROWS = [["Dispatched", "blue"], ["Picked Up", "teal"], ["At Hospital", "blue"], ["Completed", "green"], ["Completed", "green"]] as const;
const FLEET = [["Available", "var(--teal-l)"], ["On trip", "var(--info)"], ["Offline", "var(--amber)"]];
const Gap = ({ w = "70%" }: { w?: string }) => <i className="pv-gap" style={{ width: w }} />;

export function GovPreview() {
  return (
    <div className="pv gov-pv" role="img" aria-label="Layout of the Government Portal dashboard: incidents, ambulance availability and hospital capacity">
      <div className="pv-app" aria-hidden>
        <div className="pv-top">
          <img src="/logo.png" alt="" /><span className="pv-brand"><b>AAMBU</b><small>Government Portal</small></span>
          <span className="pv-search"><Icon name="search" />Search incidents, hospitals</span>
          <span className="pv-bell"><Icon name="notifications" /></span><span className="pv-user">GA</span>
        </div>
        <div className="pv-side">
          {MENU.map((group, g) => (
            <div key={g} className={`tone-${group.tone}`}>
              {group.title && <small>{group.title}</small>}
              {group.items.map(([icon, label]) => <span key={label} className={`pv-nav${g === 0 ? " on" : ""}`}><i className="pv-ic"><Icon name={icon} /></i>{label}</span>)}
            </div>
          ))}
        </div>
        <div className="pv-main">
          <div className="pv-banner">
            <i className="pv-ic"><Icon name="dashboard" /></i>
            <div><b>State Dashboard</b><small>Emergency response, fleet and hospital overview</small></div>
            <PageArt icon="location" />
          </div>
          <div className="pv-body">
            <div className="pv-two">
              <div className="pv-card pv-feature"><div><span className="pv-chip tone-red"><Icon name="emergency" />Emergency</span><b>Incidents today</b><Gap /><span className="pv-btn red">Live Operations</span></div><PageArt icon="ambulance" /></div>
              <div className="pv-card pv-feature"><div><span className="pv-chip tone-teal"><Icon name="beds" />Capacity</span><b>Beds available</b><Gap /><span className="pv-btn">View Capacity</span></div><PageArt icon="hospital" /></div>
            </div>
            <div className="pv-stats">{STATS.map(([icon, tone, label]) => <div key={label} className={`pv-card tone-${tone}`}><i className="pv-ic"><Icon name={icon} /></i><div><Gap w="34px" /><small>{label}</small></div></div>)}</div>
            <div className="pv-low">
              <div className="pv-card"><b className="pv-h">Recent Incidents</b>
                <div className="pv-table"><div><span>Case</span><span>Type</span><span>Location</span><span>Status</span></div>{ROWS.map(([status, tone], i) => <div key={i}><Gap /><Gap w="85%" /><Gap w="60%" /><span><Badge tone={tone}>{status}</Badge></span></div>)}</div>
              </div>
              <div className="pv-card"><b className="pv-h">Fleet Status</b>
                <div className="pv-ring"><span><small>Fleet</small></span></div>
                {FLEET.map(([label, color]) => <div key={label} className="pv-leg"><i style={{ background: color }} />{label}</div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
