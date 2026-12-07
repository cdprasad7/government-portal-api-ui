"use client";
import dynamic from "next/dynamic";

/* Real interactive map (Leaflet + OpenStreetMap tiles, OSRM road routing). Client-only. */
const MapInner = dynamic(() => import("./map-inner"), {
  ssr: false,
  loading: () => <div className="mini-map" style={{ height: 220, display: "grid", placeItems: "center", color: "var(--muted)", fontSize: 13 }}>Loading map…</div>,
});

export function MapView({ height = 280, label = "AAMBU-108-4452", eta = "8 min", progress = 0.55 }: { height?: number; label?: string; eta?: string; progress?: number }) {
  // progress = 1 with no ETA → show a single location pin (e.g. Contact page) instead of a route
  const mode = eta === "—" ? "location" : "route";
  return <MapInner height={height} label={label} eta={eta} progress={progress} mode={mode} />;
}
