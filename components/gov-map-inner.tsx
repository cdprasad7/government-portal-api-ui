"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type M = { p: [number, number]; k: "incident" | "ambulance" | "hospital"; t: string };
const MARKERS: M[] = [
  { p: [22.5726, 88.3639], k: "incident", t: "INC-20261130-001 · Salt Lake" },
  { p: [22.5958, 88.2636], k: "incident", t: "INC-20261130-002 · Howrah" },
  { p: [23.5204, 87.3119], k: "incident", t: "INC-20261130-003 · Durgapur" },
  { p: [23.6889, 86.9661], k: "incident", t: "INC-20261130-004 · Asansol" },
  { p: [26.7271, 88.3953], k: "incident", t: "INC-20261130-005 · Siliguri" },
  { p: [22.5448, 88.3426], k: "ambulance", t: "WB-108-023 · En Route" },
  { p: [22.8, 88.4], k: "ambulance", t: "WB-108-017 · At Scene" },
  { p: [23.25, 87.86], k: "ambulance", t: "WB-108-031 · Transporting" },
  { p: [24.8, 88.14], k: "ambulance", t: "WB-108-036 · En Route" },
  { p: [22.5382, 88.3434], k: "hospital", t: "S.S.K.M. Hospital" },
  { p: [22.5726, 88.3639], k: "hospital", t: "Medical College & Hospital" },
  { p: [27.0, 88.26], k: "hospital", t: "North Bengal Medical College" },
  { p: [23.2324, 87.8615], k: "hospital", t: "Burdwan Medical College" },
];
const COLOR = { incident: "#E5192D", ambulance: "#0E7C45", hospital: "#1D7FD6" } as const;
const GLYPH = { incident: "!", ambulance: "🚑", hospital: "+" } as const;

export default function GovMapInner({ height, incidentIds }: { height: number; incidentIds?: string[] }) {
  const el = useRef<HTMLDivElement>(null);
  const incidentKey = incidentIds?.join("|");
  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { center: [23.6, 88.0], zoom: 7, scrollWheelZoom: false, attributionControl: true });
    const street = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19, subdomains: "abcd", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    });
    const satellite = L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19, attribution: 'Imagery &copy; <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics, and the GIS User Community',
    });
    satellite.addTo(map);
    L.control.layers({ Satellite: satellite, Street: street }, undefined, { collapsed: false, position: "topright" }).addTo(map);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
    map.on("focus", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());
    MARKERS.filter((m) => m.k !== "incident" || incidentKey === undefined || incidentKey.split("|").some((id) => m.t.includes(id))).forEach((m) => {
      const icon = L.divIcon({ className: "", iconSize: [30, 36], iconAnchor: [15, 34],
        html: `<div class="gm-pin" style="--c:${COLOR[m.k]}"><span>${GLYPH[m.k]}</span></div>` });
      L.marker(m.p, { icon }).addTo(map).bindPopup(`<b>${m.t}</b>`);
    });
    return () => { map.remove(); };
  }, [incidentKey]);
  return <div ref={el} className="leaflet-wrap" style={{ height }} role="region" aria-label="Map of emergency incidents, ambulances and hospitals in West Bengal" tabIndex={0} />;
}
