import type { Metadata } from "next";
import Link from "next/link";
import { FlagHero } from "@/components/flag-hero";
import { GovPreview } from "@/components/gov-preview";
import { Btn, Icon, Logo } from "@/components/ui";

export const metadata: Metadata = {
  title: { absolute: "AAMBU Government Portal | One view of emergency response" },
  description: "AAMBU gives government and health departments a shared view of emergency incidents, ambulance fleets and hospital capacity.",
};

const BENEFITS = [
  ["emergency", "Live operations", "Follow emergency incidents, dispatch activity and response status on one map."],
  ["ambulance", "Fleet oversight", "See which ambulances are available, on a trip or offline."],
  ["beds", "Hospital capacity", "Compare general and ICU bed availability across districts and hospitals."],
  ["success", "Registration approvals", "Review hospital and ambulance applications before they join the network."],
  ["analytics", "Reports and audit", "Export performance reports and check who did what, and when."],
];
const STEPS = [
  ["Incident recorded", "An emergency is logged with its location, type and severity."],
  ["Dispatch monitored", "The control room follows the assigned ambulance from dispatch to the scene."],
  ["Hospital readiness checked", "Bed and ICU availability help teams choose where the patient goes."],
  ["Response reviewed", "Incidents and key actions stay on record for reporting and audit."],
];
const GROUPS = [
  ["analytics", "Government & health departments", "Operational visibility, performance reporting and auditable workflows.", "https://aambu.in/solutions-government-and-health.html"],
  ["hospital", "Hospitals & emergency departments", "Actionable arrival information, ETA visibility and transfer coordination.", "https://aambu.in/solutions-hospitals.html"],
  ["ambulance", "Ambulance operators", "Unified fleet profile, structured dispatch requests and digital trip history.", "https://aambu.in/solutions-ambulance-operators.html"],
  ["care_team", "Citizens & caregivers", "Clearer request status and trip updates when the service is enabled.", "https://aambu.in/solutions-citizen-journey.html"],
];
const PRINCIPLES = [
  ["Complement existing services", "Work with established emergency systems and operational authorities."],
  ["Accountability by design", "Record key workflow events so teams can review what happened."],
  ["Respect each role", "Show relevant information according to each participant’s responsibilities."],
];

export default function HomePage() {
  return (
    <div className="lp gov-lp">
      <a href="#content" className="sr">Skip to content</a>
      <header className="header">
        <Logo href="/" />
        <nav className="lp-nav" aria-label="Main">
          <a href="#capabilities">Capabilities</a><a href="#how-it-works">How it works</a><a href="#network">Network</a><a href="#contact">Contact</a>
        </nav>
        <Btn variant="danger" href="/login">Login</Btn>
      </header>

      <main id="content">
        <section className="lp-hero">
          <FlagHero alt="Illustration of people from across India forming the map of the country in front of the national flag" />
          <div className="lp-in">
            <div className="lp-pitch">
              <h1>One view of emergency response across the state.</h1>
              <p>AAMBU brings emergency incidents, ambulance fleets and hospital capacity together for government and health departments, so control rooms can act on shared information and review every response.</p>
              <div className="lp-cta">
                <Btn variant="danger" href="/login">Login to Portal</Btn>
                <a className="btn btn-outline" href="#how-it-works">See how it works</a>
              </div>
            </div>
          </div>
        </section>

        <section id="capabilities" className="lp-in lp-sec">
          <div className="lp-head"><h2>What your department can do</h2><p>The tools a state control room and its district teams use each day.</p></div>
          <ul className="lp-benefits">
            {BENEFITS.map(([icon, title, text]) => (
              <li key={title}><Icon name={icon} size={26} color="var(--teal)" /><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" className="lp-band">
          <div className="lp-in lp-sec">
            <div className="lp-head"><h2>Oversight from first call to final report</h2><p>Authorised staff see information relevant to their role, and key events are recorded for review.</p></div>
            <div className="lp-flow">
              <ol className="lp-steps">
                {STEPS.map(([title, text], i) => (
                  <li key={title}><span className="lp-num" aria-hidden>{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>
                ))}
              </ol>
              <figure className="lp-shot">
                <GovPreview />
                <figcaption>The layout of the Government Portal. Live figures appear after you sign in.</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="network" className="lp-in lp-sec">
          <div className="lp-head"><h2>Designed around the people doing the work</h2><p>Role-specific workflows bring participating teams into a clearer shared picture.</p></div>
          <div className="lp-groups">
            {GROUPS.map(([icon, title, text, href]) => (
              <a key={title} href={href} target="_blank" rel="noreferrer"><Icon name={icon} size={26} color="var(--teal)" /><div><h3>{title}</h3><p>{text}</p><span className="link">Read more on aambu.in →</span></div></a>
            ))}
          </div>
        </section>

        <section className="lp-band">
          <div className="lp-in lp-sec lp-about">
            <div className="lp-head"><h2>Help teams work from clearer, more consistent information</h2><p>AAMBU is a technology-enabled coordination layer designed to connect people and organisations from request and dispatch through hospital coordination and operational review.</p></div>
            <ul className="lp-principles">{PRINCIPLES.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ul>
          </div>
        </section>

        <section className="lp-close">
          <div className="lp-in">
            <div><h2>Open your department’s workspace</h2><p>Sign in with the account issued by your department administrator.</p></div>
            <div className="lp-cta"><Btn variant="danger" href="/login">Login to Portal</Btn><a className="btn btn-outline" href="mailto:info@aambu.in">Contact AAMBU</a></div>
          </div>
        </section>
      </main>

      <footer id="contact" className="lp-foot">
        <div className="lp-in">
          <div className="lp-foot-grid">
            <div><Logo href="/" /><p>AAMBU is an integrated emergency and patient transport coordination platform designed to support ambulance dispatch, fleet visibility, hospital coordination and operational monitoring.</p></div>
            <div><h3>Government Portal</h3><Link href="/login">Staff login</Link><Link href="/forgot-password">Reset password</Link><a href="https://aambu.in/" target="_blank" rel="noreferrer">Visit aambu.in</a></div>
            <div><h3>Contact</h3><a href="tel:+912246055448">+91 22 4605 5448</a><a href="tel:+918697614503">+91 86976 14503</a><a href="mailto:info@aambu.in">info@aambu.in</a><a href="mailto:sales@aambu.in">sales@aambu.in</a></div>
            <div><h3>Offices</h3><address>1110, Mayuresh Cosmos, Plot no. 37, Sector 11, CBD Belapur, Navi Mumbai 400614</address><address>G1, Plot No. 2964, Nayabad, Panchasayar, Kolkata, West Bengal 700094</address></div>
          </div>
          <p className="lp-legal">AAMBU is a technology platform for emergency and patient transport coordination. It does not provide medical advice and does not replace existing emergency services or authorised control-room procedures. Features and availability depend on deployed configuration, participating organisations, integrations and operating conditions.</p>
          <p className="lp-legal">&copy; {new Date().getFullYear()} AAMBU</p>
        </div>
      </footer>
    </div>
  );
}
