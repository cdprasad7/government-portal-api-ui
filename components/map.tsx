"use client";
import dynamic from "next/dynamic";

export type MapPoint = { latitude?: number | null; longitude?: number | null; label: string; kind?: "ambulance"|"hospital"|"incident" };
const MapInner = dynamic(() => import("./map-inner"), { ssr: false });

export function MapView({ height = 280, points = [] }: {
  height?: number; points?: MapPoint[]; label?: string; eta?: string; progress?: number; satellite?: boolean;
}) {
  const valid = points.filter(({latitude: a, longitude: b}) =>
    typeof a === 'number' && typeof b === 'number' &&
    Math.abs(a) <= 90 && Math.abs(b) <= 180 && (a !== 0 || b !== 0));
  if (!valid.length) return <div className="muted" role="status">No reported GPS coordinates available.</div>;
  return <MapInner height={height} points={valid} />;
}
