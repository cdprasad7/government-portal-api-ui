/* Flat AAMBU illustrations, drawn in the same palette as the Citizen app.
   Every page scene shares a 200 × 120 canvas so they are interchangeable. */
import type { ReactNode } from "react";

const P = { navy: "#0E2A47", navy2: "#173F6A", red: "#E53947", redD: "#C9232F", teal: "#14B3A3", tealD: "#0E8F83", mint: "#CFF1ED", blue: "#2F6FE4", glass: "#D8EEF8", amber: "#F5A623", line: "#DCE5EF", soft: "#EEF3F8", skin: "#F2C29B", skin2: "#C98F66", white: "#FFFFFF" };

function Cross({ x, y, s = 14, c = P.red }: { x: number; y: number; s?: number; c?: string }) {
  const t = s * 0.34;
  return <path fill={c} d={`M${x - t / 2} ${y - s / 2}h${t}v${(s - t) / 2}h${(s - t) / 2}v${t}h${-(s - t) / 2}v${(s - t) / 2}h${-t}v${-(s - t) / 2}h${-(s - t) / 2}v${-t}h${(s - t) / 2}z`} />;
}

/** Side view of the AAMBU ambulance. Occupies roughly 150 × 84 from its origin. */
function Van({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x="44" y="1" width="15" height="7" rx="3" fill={P.red} /><rect x="59" y="1" width="15" height="7" rx="3" fill={P.blue} />
      <path d="M8 8h92c5 0 8 1 11 5l17 23 14 5c5 2 7 5 7 10v17c0 3-2 5-5 5H7c-4 0-6-2-6-6V15c0-4 3-7 7-7Z" fill={P.white} />
      <path d="M1 46h146c2 2 2 4 2 8H1Z" fill={P.red} />
      <path d="M1 57h148v3H1Z" fill={P.teal} />
      <path d="M103 15h3c2 0 3 1 4 2l14 19h-21Z" fill={P.glass} /><path d="M82 15h16v21H82Z" fill={P.glass} />
      <path d="M79 11v60M101 11v60" stroke={P.line} strokeWidth="1.4" />
      <rect x="85" y="40" width="7" height="2" rx="1" fill="#9AA7B8" /><rect x="104" y="40" width="7" height="2" rx="1" fill="#9AA7B8" />
      <circle cx="40" cy="27" r="13" fill="#FDECEE" /><Cross x={40} y={27} s={16} />
      <rect x="143" y="47" width="6" height="6" rx="2" fill={P.amber} />
      <path d="M1 67h148v2c0 3-2 5-5 5H7c-4 0-6-2-6-5Z" fill={P.navy2} />
      {[30, 118].map((cx) => <g key={cx}><circle cx={cx} cy="73" r="13" fill="#16283B" /><circle cx={cx} cy="73" r="6.5" fill="#E6ECF2" /><circle cx={cx} cy="73" r="2.4" fill="#16283B" /></g>)}
    </g>
  );
}

function Tree({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-1.8" y="-18" width="3.6" height="18" rx="1.5" fill="#7B5B3A" /><circle cy="-25" r="12" fill="#4FB583" /><circle cx="4" cy="-29" r="7" fill="#6CCB9A" /></g>;
}

/** Hospital front elevation, 120 × 84, origin at its top-left. */
function Building({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x="0" y="30" width="34" height="54" rx="3" fill="#E3EBF3" /><rect x="86" y="30" width="34" height="54" rx="3" fill="#E3EBF3" />
      <rect x="28" y="6" width="64" height="78" rx="4" fill={P.white} /><rect x="28" y="6" width="64" height="7" rx="3" fill={P.teal} />
      <circle cx="60" cy="25" r="9" fill="#FDECEE" /><Cross x={60} y={25} s={11} />
      <g fill="#8CC6F0">{[38, 50, 62, 74].map((wx) => <rect key={wx} x={wx} y="40" width="8" height="9" rx="1.5" />)}{[38, 74].map((wx) => <rect key={wx} x={wx} y="55" width="8" height="9" rx="1.5" />)}
        {[6, 19, 93, 106].map((wx) => [38, 52].map((wy) => <rect key={`${wx}-${wy}`} x={wx} y={wy} width="8" height="8" rx="1.5" />))}</g>
      <rect x="48" y="56" width="24" height="4" rx="1" fill={P.red} /><rect x="51" y="60" width="18" height="24" fill={P.navy2} /><path d="M60 60v24" stroke="#8CC6F0" strokeWidth="1.2" />
    </g>
  );
}

function Person({ x, y, coat = P.white, hair = P.navy, skin = P.skin, k = 1, steth }: { x: number; y: number; coat?: string; hair?: string; skin?: string; k?: number; steth?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-24 52c0-19 9-28 24-28s24 9 24 28Z" fill={coat} />
      <path d="M-7 18h14v8c0 4-3 7-7 7s-7-3-7-7Z" fill={skin} />
      <circle cy="8" r="13" fill={skin} /><path d="M-14 8c-1-12 5-18 14-18s15 6 14 18c-3-1-4-5-5-8-5 3-12 4-18 2-2 2-3 4-5 6Z" fill={hair} />
      {steth && <><path d="M-9 26c0 10 3 14 9 14s9-4 9-14" fill="none" stroke={P.navy2} strokeWidth="2" /><circle cy="42" r="3" fill={P.red} /></>}
    </g>
  );
}

const ground = <ellipse cx="100" cy="112" rx="92" ry="6" fill="#fff" opacity=".1" />;

const SCENES: Record<string, ReactNode> = {
  ambulance: <>{ground}<g stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round"><path d="M4 52h18M0 68h14M8 84h12" /></g><Van x={30} y={22} k={1.08} /></>,
  hospital: <>{ground}<Tree x={22} y={110} k={1.1} /><Tree x={182} y={110} k={0.95} /><Building x={34} y={14} k={1.14} /></>,
  map: <>
    <path d="M22 26 70 14l56 14 52-14v82l-52 14-56-14-48 12Z" fill="#F2F5F0" /><path d="M70 14l56 14v82L70 96Z" fill="#E2EDDF" />
    <path d="M30 88c24-30 40 2 62-20s18-32 60-30" fill="none" stroke={P.white} strokeWidth="9" strokeLinecap="round" /><path d="M30 88c24-30 40 2 62-20s18-32 60-30" fill="none" stroke={P.red} strokeWidth="3.6" strokeDasharray="1 7" strokeLinecap="round" />
    <circle cx="30" cy="88" r="6" fill={P.blue} stroke="#fff" strokeWidth="3" /><path d="M152 42c-9-11-14-17-14-24a14 14 0 1 1 28 0c0 7-5 13-14 24Z" fill={P.red} /><circle cx="152" cy="18" r="5.5" fill="#fff" />
    <Van x={82} y={44} k={0.36} /></>,
  bed: <>{ground}
    <rect x="148" y="14" width="34" height="26" rx="5" fill={P.navy} stroke="#5E80A6" strokeWidth="2" /><path d="M152 28h7l3-7 4 13 3-6h9" fill="none" stroke={P.teal} strokeWidth="2" strokeLinejoin="round" /><path d="M165 40v58" stroke="#8FA6BF" strokeWidth="3" />
    <path d="M26 34v70M150 62v42" stroke="#C4D2E0" strokeWidth="6" strokeLinecap="round" /><rect x="26" y="76" width="126" height="12" rx="4" fill="#8FA6BF" />
    <rect x="30" y="60" width="120" height="18" rx="6" fill={P.white} /><rect x="32" y="50" width="32" height="15" rx="7" fill={P.glass} /><circle cx="54" cy="48" r="10" fill={P.skin} /><path d="M44 46c0-8 5-11 11-11 4 0 7 2 8 5-5 2-10 2-13 1-2 1-4 3-6 5Z" fill={P.navy} />
    <path d="M64 58c10-8 24-8 40-5l40 5c4 1 6 4 6 8v12H66Z" fill={P.teal} /><path d="M64 58c8-5 14-6 22-6l-4 26H66Z" fill="#7FD9CF" /><Cross x={118} y={66} s={12} c="#fff" /></>,
  records: <>{ground}
    <rect x="58" y="12" width="84" height="98" rx="10" fill="#8CB4E8" /><rect x="64" y="20" width="72" height="84" rx="6" fill={P.white} /><rect x="84" y="6" width="32" height="14" rx="6" fill={P.navy2} stroke="#8CB4E8" strokeWidth="2" />
    <circle cx="80" cy="40" r="9" fill={P.mint} /><circle cx="80" cy="37" r="3.4" fill={P.tealD} /><path d="M73 46c1-5 13-5 14 0Z" fill={P.tealD} /><g fill={P.line}><rect x="95" y="34" width="32" height="4" rx="2" /><rect x="95" y="42" width="22" height="4" rx="2" /><rect x="72" y="82" width="56" height="4" rx="2" /><rect x="72" y="91" width="38" height="4" rx="2" /></g>
    <path d="M71 65h13l5-10 8 19 6-13 4 4h22" fill="none" stroke={P.red} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="146" cy="88" r="17" fill={P.teal} stroke={P.navy2} strokeWidth="3" /><path d="m138 88 6 6 11-12" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></>,
  team: <>{ground}<Person x={50} y={46} coat={P.teal} hair="#3A2A22" skin={P.skin2} k={1.16} /><Person x={150} y={46} coat="#8CB4E8" hair={P.navy} k={1.16} /><Person x={100} y={30} k={1.46} hair="#20140F" steth /></>,
  analytics: <>{ground}
    <rect x="28" y="12" width="144" height="90" rx="10" fill={P.white} /><path d="M28 22c0-6 4-10 10-10h124c6 0 10 4 10 10v5H28Z" fill="#8CB4E8" /><g fill="#fff"><circle cx="38" cy="20" r="2.4" /><circle cx="46" cy="20" r="2.4" /><circle cx="54" cy="20" r="2.4" /></g>
    {[[42, 24, P.teal], [57, 36, P.blue], [72, 30, P.teal], [87, 46, P.red]].map(([x, h, c]) => <rect key={x as number} x={x as number} y={92 - (h as number)} width="10" height={h as number} rx="3" fill={c as string} />)}
    <circle cx="138" cy="50" r="15" fill="none" stroke={P.line} strokeWidth="8" /><circle cx="138" cy="50" r="15" fill="none" stroke={P.teal} strokeWidth="8" strokeDasharray="60 95" transform="rotate(-90 138 50)" /><g fill={P.line}><rect x="116" y="77" width="44" height="4" rx="2" /><rect x="116" y="86" width="30" height="4" rx="2" /></g></>,
  call: <>{ground}
    <rect x="30" y="12" width="126" height="84" rx="10" fill={P.white} /><rect x="36" y="18" width="114" height="72" rx="6" fill={P.glass} /><svg x="36" y="18" width="114" height="72" viewBox="36 18 114 72"><Person x={93} y={34} k={1.2} hair="#20140F" steth /></svg>
    <rect x="112" y="24" width="32" height="24" rx="5" fill={P.navy2} stroke="#fff" strokeWidth="2" /><svg x="113" y="25" width="30" height="22" viewBox="113 25 30 22"><Person x={128} y={31} k={0.44} coat={P.teal} skin={P.skin2} /></svg>
    <circle cx="160" cy="84" r="18" fill={P.teal} stroke={P.navy2} strokeWidth="3" /><rect x="149" y="77" width="14" height="14" rx="3.5" fill="#fff" /><path d="m165 82 6-4v12l-6-4Z" fill="#fff" /></>,
  bell: <>{ground}
    <path d="M100 14c-20 0-32 14-32 34v22L58 86c-2 4 0 7 4 7h76c4 0 6-3 4-7l-10-16V48c0-20-12-34-32-34Z" fill={P.amber} /><path d="M100 14c20 0 32 14 32 34v22l10 16c2 4 0 7-4 7h-24c8-20 6-60-14-79Z" fill="#E08F0C" /><rect x="95" y="6" width="10" height="12" rx="5" fill={P.amber} /><path d="M88 97h24c0 7-5 12-12 12s-12-5-12-12Z" fill="#fff" />
    <circle cx="134" cy="30" r="15" fill={P.red} stroke={P.navy2} strokeWidth="3" /><path d="M134 22v9M134 36.5v.5" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /><g fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round"><path d="M50 34c-6 10-6 22 0 32M38 26c-10 15-10 33 0 48" /></g></>,
  shield: <>{ground}
    <path d="M100 8c14 9 28 13 44 14v30c0 28-17 46-44 56-27-10-44-28-44-56V22c16-1 30-5 44-14Z" fill={P.white} /><path d="M100 18c11 7 22 10 34 11v24c0 22-13 36-34 45Z" fill={P.teal} /><path d="M100 18c-11 7-22 10-34 11v24c0 22 13 36 34 45Z" fill="#7FD9CF" />
    <path d="m84 55 12 12 22-24" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></>,
  gear: <>{ground}
    <rect x="34" y="18" width="132" height="84" rx="10" fill={P.white} />{[[36, 70, P.teal], [58, 112, P.blue], [80, 84, P.red]].map(([y, x, c]) => <g key={y as number}><path d={`M50 ${y}h100`} stroke={P.line} strokeWidth="6" strokeLinecap="round" /><path d={`M50 ${y}H${x}`} stroke={c as string} strokeWidth="6" strokeLinecap="round" /><circle cx={x as number} cy={y as number} r="8" fill="#fff" stroke={c as string} strokeWidth="4" /></g>)}</>,
  support: <>{ground}
    <Person x={84} y={34} k={1.44} coat={P.teal} hair="#20140F" /><path d="M63 46a21 21 0 0 1 42 0" fill="none" stroke="#fff" strokeWidth="4" /><rect x="58" y="42" width="9" height="15" rx="4.5" fill={P.red} /><rect x="101" y="42" width="9" height="15" rx="4.5" fill={P.red} /><path d="M105 57c0 7-5 9-12 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M128 18h46c5 0 8 3 8 8v20c0 5-3 8-8 8h-30l-12 10V54h-4c-5 0-8-3-8-8V26c0-5 3-8 8-8Z" fill={P.white} /><g fill={P.blue}><circle cx="139" cy="36" r="3.6" /><circle cx="151" cy="36" r="3.6" /><circle cx="163" cy="36" r="3.6" /></g></>,
};

const BY_ICON: Record<string, string> = {
  emergency: "ambulance", ambulance: "ambulance", trip_history: "ambulance", gps: "map", location: "map",
  beds: "bed", transfer: "bed", hospital: "hospital", dashboard: "team",
  patient: "records", records: "records", handover: "records", success: "records", vitals: "records", reports: "analytics", analytics: "analytics",
  care_team: "team", add: "team", edit: "team", video_call: "call", audio_call: "call", meetings: "call",
  notifications: "bell", security: "shield", password: "shield", settings: "gear", email: "support", support: "support",
};

/** Illustration for a page, picked from the page's icon name. */
export function PageArt({ icon, className = "" }: { icon: string; className?: string }) {
  return <svg className={`art ${className}`} viewBox="0 0 200 120" aria-hidden focusable="false">{SCENES[BY_ICON[icon] ?? "hospital"]}</svg>;
}

/** Wide scene: ambulance arriving at the hospital. */
export function HeroScene() {
  return (
    <div className="scene" aria-hidden>
      <svg viewBox="0 0 640 280" width="100%" height="100%" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#BFE3F6" /><stop offset="1" stopColor="#EAF7FC" /></linearGradient></defs>
        <rect width="640" height="280" fill="url(#sky)" /><circle cx="548" cy="52" r="24" fill="#FFE7A8" />
        <g fill="#fff" opacity=".9"><path d="M70 66a14 14 0 0 1 27-5 11 11 0 0 1 15 10 9 9 0 0 1-3 17H72a11 11 0 0 1-2-22Z" /><path d="M456 92a10 10 0 0 1 19-4 8 8 0 0 1 11 7 7 7 0 0 1-2 13h-27a8 8 0 0 1-1-16Z" /></g>
        <g fill="#A9D0E6"><path d="M0 130h38v96H0ZM44 104h34v122H44ZM84 142h40v84H84ZM520 116h36v110h-36ZM562 144h34v82h-34ZM602 98h38v128h-38Z" /></g>
        <path d="M0 214q160-22 320-6t320-4v76H0Z" fill="#BFE6C4" />
        <Tree x={128} y={222} k={1.7} /><Tree x={468} y={222} k={1.8} /><Tree x={574} y={226} k={1.4} /><Tree x={58} y={226} k={1.3} />
        <Building x={184} y={38} k={2.22} />
        <path d="M0 226h640v54H0Z" fill="#5B6E84" /><path d="M0 226h640v5H0Z" fill="#DCE5EF" /><path d="M10 256h620" stroke="#fff" strokeWidth="4" strokeDasharray="26 20" opacity=".8" />
        <ellipse cx="190" cy="262" rx="112" ry="5" fill="#0E2A47" opacity=".28" /><Van x={82} y={142} k={1.4} />
        <path d="M524 170c-19-23-28-35-28-49a28 28 0 1 1 56 0c0 14-9 26-28 49Z" fill="#E53947" /><circle cx="524" cy="120" r="17" fill="#fff" /><Cross x={524} y={120} s={20} />
      </svg>
    </div>
  );
}
