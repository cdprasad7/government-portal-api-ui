"use client";

import dynamic from "next/dynamic";

export type GovMapMarker = {
  id: string;
  p: [number, number];
  k: "incident" | "ambulance" | "hospital";
  t: string;
};

const Inner = dynamic(
  () => import("./gov-map-inner"),
  {
    ssr: false,
    loading: () => (
      <div
        className="mini-map"
        style={{
          height: 240,
          display: "grid",
          placeItems: "center",
          color: "var(--muted)",
          fontSize: 13,
        }}
      >
        Loading map...
      </div>
    ),
  }
);

export function GovMap({
  height = 280,
  incidentIds,
  markers = [],
}: {
  height?: number;
  incidentIds?: string[];
  markers?: GovMapMarker[];
}) {
  return (
    <Inner
      height={height}
      incidentIds={incidentIds}
      markers={markers}
    />
  );
}