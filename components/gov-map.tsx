"use client";
import dynamic from "next/dynamic";
import type { Point } from "@/lib/gov-data";

const Inner = dynamic(() => import("./gov-map-inner"), {
  ssr: false,
  loading: () => <div className="mini-map" style={{ height: 240, display: "grid", placeItems: "center", color: "var(--muted)", fontSize: 13 }}>Loading map…</div>,
});

/** Leaflet map (client-only) of the positions returned by the API. */
export function GovMap({ height = 280, points }: { height?: number; points: Point[] }) {
  return (
    <>
      <Inner height={height} points={points} />
      <div className="g-legend">
        {points.length
          ? <><span><i style={{ background: "#D92D3B" }} />Incident</span><span><i style={{ background: "#017E7E" }} />Ambulance</span></>
          : <span>No incident or ambulance has reported a position yet.</span>}
      </div>
    </>
  );
}
