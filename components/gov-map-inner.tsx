"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Point } from "@/lib/gov-data";

const COLOR = { incident: "#D92D3B", ambulance: "#017E7E" } as const;
const GLYPH = { incident: "!", ambulance: "🚑" } as const;

export default function GovMapInner({ height, points }: { height: number; points: Point[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pins = useRef<L.LayerGroup | null>(null);
  const fitted = useRef("");
  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { center: [22.6, 79.5], zoom: 5, scrollWheelZoom: false });
    const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });
    const satellite = L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19, attribution: 'Imagery &copy; <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics, and the GIS User Community',
    });
    street.addTo(m);
    L.control.layers({ Street: street, Satellite: satellite }, undefined, { collapsed: false, position: "topright" }).addTo(m);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(m);
    m.on("focus", () => m.scrollWheelZoom.enable());
    m.on("blur", () => m.scrollWheelZoom.disable());
    map.current = m; pins.current = L.layerGroup().addTo(m); fitted.current = "";
    return () => { m.remove(); map.current = null; pins.current = null; };
  }, []);

  const key = JSON.stringify(points);
  useEffect(() => {
    const layer = pins.current;
    if (!layer || !map.current) return;
    const list: Point[] = JSON.parse(key);
    layer.clearLayers();
    list.forEach((p) => {
      const icon = L.divIcon({ className: "", iconSize: [30, 36], iconAnchor: [15, 34], html: `<div class="gm-pin" style="--c:${COLOR[p.kind]}"><span>${GLYPH[p.kind]}</span></div>` });
      const popup = document.createElement("b");
      popup.textContent = p.text; // record text is never treated as HTML
      L.marker([p.lat, p.lng], { icon, title: p.text }).addTo(layer).bindPopup(popup);
    });
    /* Move the view only when pins appear or disappear, so a refresh does not undo the user's zoom. */
    const set = list.map((p) => p.text.split(" · ")[0]).join("|");
    if (list.length && set !== fitted.current) { fitted.current = set; map.current.fitBounds(L.latLngBounds(list.map((p) => [p.lat, p.lng])), { padding: [45, 45], maxZoom: 13 }); }
  }, [key]);
  return <div ref={el} className="leaflet-wrap" style={{ height }} role="region" aria-label="Map of open incidents and ambulances" tabIndex={0} />;
}
