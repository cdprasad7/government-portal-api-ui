/* Lightweight SVG charts — no runtime deps */
export function Donut({ segments, size = 150, stroke = 22, center }: { segments: { v: number; c: string; l?: string }[]; size?: number; stroke?: number; center?: { big: string; small: string } }) {
  const total = segments.reduce((a, s) => a + s.v, 0) || 1; const r = (size - stroke) / 2; const C = 2 * Math.PI * r; let off = 0;
  return (
    <div className="donut" style={{ width: size, height: size }} role="img" aria-label={segments.map((s) => `${s.l ?? ""} ${s.v}`).join(", ")}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        {segments.map((s, i) => { const len = (s.v / total) * C; const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.c} strokeWidth={stroke} strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />; off += len; return el; })}
      </svg>
      {center && <div className="mid"><b>{center.big}</b><span>{center.small}</span></div>}
    </div>
  );
}
export function LineChart({ data, labels, color = "var(--teal)", height = 160, area = true }: { data: number[]; labels: string[]; color?: string; height?: number; area?: boolean }) {
  const W = 420, H = height, p = 24; const max = Math.max(...data) * 1.15, min = Math.min(...data) * 0.7;
  const x = (i: number) => p + (i * (W - p * 2)) / (data.length - 1); const y = (v: number) => H - 22 - ((v - min) / (max - min)) * (H - 40);
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Trend: ${labels.map((l, i) => `${l} ${data[i]}`).join(", ")}`}>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={p} x2={W - p} y1={20 + i * ((H - 44) / 3)} y2={20 + i * ((H - 44) / 3)} stroke="var(--border)" />)}
      {area && <path d={`${d} L${x(data.length - 1)},${H - 22} L${x(0)},${H - 22} Z`} fill={color} opacity=".12" />}
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="var(--surface)" stroke={color} strokeWidth="2" />)}
      {labels.map((l, i) => <text key={l} x={x(i)} y={H - 6} fontSize="10" fill="var(--muted)" textAnchor="middle">{l}</text>)}
      <text x={x(data.length - 1)} y={y(data[data.length - 1]) - 9} fontSize="11" fontWeight="700" fill={color} textAnchor="middle">{data[data.length - 1]}</text>
    </svg>
  );
}
export function BarChart({ data, labels, color = "var(--teal)", height = 160 }: { data: number[]; labels: string[]; color?: string; height?: number }) {
  const W = 420, H = height, p = 20; const max = (Math.max(...data) || 1) * 1.15; const bw = (W - p * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Bar chart: ${labels.map((l, i) => `${l} ${data[i]}`).join(", ")}`}>
      {data.map((v, i) => { const h = (v / max) * (H - 42); return <g key={i}><rect x={p + i * bw + bw * 0.18} y={H - 22 - h} width={bw * 0.64} height={h} rx="4" fill={color} /><text x={p + i * bw + bw / 2} y={H - 26 - h} fontSize="10" fontWeight="700" fill="var(--text)" textAnchor="middle">{v}</text><text x={p + i * bw + bw / 2} y={H - 6} fontSize="10" fill="var(--muted)" textAnchor="middle">{labels[i]}</text></g>; })}
    </svg>
  );
}
