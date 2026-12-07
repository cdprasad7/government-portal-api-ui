"use client";
import dynamic from "next/dynamic";

/* Leaflet map of West Bengal with incident / ambulance / hospital markers (client-only). */
const Inner = dynamic(() => import("./gov-map-inner"), {
  ssr: false,
  loading: () => <div className="mini-map" style={{ height: 240, display: "grid", placeItems: "center", color: "var(--muted)", fontSize: 13 }}>Loading map…</div>,
});
export function GovMap({ height = 280, incidentIds }: { height?: number; incidentIds?: string[] }) { return <Inner height={height} incidentIds={incidentIds} />; }
