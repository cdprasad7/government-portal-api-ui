"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* City Care Hospital (Vashi, Navi Mumbai) – replace with your hospital's coordinates / API data */
export const HOSPITAL_POS: [number, number] = [19.0745, 72.9989];
const AMBULANCE_START: [number, number] = [19.0307, 73.0662]; // Kharghar
const HQ_POS: [number, number] = [19.0176, 72.8562]; // AAMBU HQ (demo)

const hospitalIcon = () => L.divIcon({ className: "", iconSize: [38, 46], iconAnchor: [19, 44],
  html: `<div class="mk-hosp"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div>` });
const ambulanceIcon = (label: string) => L.divIcon({ className: "", iconSize: [40, 40], iconAnchor: [20, 20],
  html: `<div class="mk-amb"><i></i><b>🚑</b></div><div class="mk-label">${label}</div>` });
const startIcon = () => L.divIcon({ className: "", iconSize: [16, 16], iconAnchor: [8, 8], html: `<div class="mk-start"></div>` });

async function fetchRoute(a: [number, number], b: [number, number]): Promise<[number, number][]> {
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`);
    const j = await r.json();
    return j.routes[0].geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]);
  } catch { return [a, b]; } // offline fallback: straight line
}

export default function MapInner({ height, label, eta, progress, mode }: { height: number; label: string; eta: string; progress: number; mode: "route" | "location" }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const center = mode === "location" ? HQ_POS : HOSPITAL_POS;
    const map = L.map(el.current, { center, zoom: mode === "location" ? 15 : 12, scrollWheelZoom: false, attributionControl: true });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19, subdomains: "abcd", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(map);
    map.on("focus", () => map.scrollWheelZoom.enable()); map.on("blur", () => map.scrollWheelZoom.disable());

    let dead = false;
    if (mode === "location") {
      L.marker(HQ_POS, { icon: hospitalIcon() }).addTo(map).bindPopup("<b>AAMBU HQ</b><br>Emergency Response Network").openPopup();
    } else {
      L.marker(HOSPITAL_POS, { icon: hospitalIcon() }).addTo(map).bindTooltip("Our Hospital", { permanent: true, direction: "right", offset: [14, -20], className: "mk-tip" });
      fetchRoute(AMBULANCE_START, HOSPITAL_POS).then((pts) => {
        if (dead) return;
        L.polyline(pts, { color: "#fff", weight: 9, opacity: 0.95, lineCap: "round" }).addTo(map);
        const line = L.polyline(pts, { color: "#E5192D", weight: 5, lineCap: "round", lineJoin: "round" }).addTo(map);
        L.marker(pts[0], { icon: startIcon() }).addTo(map);
        const at = pts[Math.min(pts.length - 1, Math.floor((pts.length - 1) * progress))];
        L.marker(at, { icon: ambulanceIcon(label), zIndexOffset: 1000 }).addTo(map).bindPopup(`<b>${label}</b><br>ETA ${eta}`);
        map.fitBounds(line.getBounds(), { paddingTopLeft: [40, 64], paddingBottomRight: [40, 40] });
      });
    }
    return () => { dead = true; map.remove(); };
  }, [label, eta, progress, mode]);
  return <div ref={el} className="leaflet-wrap" style={{ height }} role="region" aria-label={`Map: ${label}${mode === "route" ? `, arriving in ${eta}` : ""}`} tabIndex={0} />;
}
