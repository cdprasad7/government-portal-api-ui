"use client";
import L from "leaflet";
import {labels, locationIcon, LocationLegend} from "./location-icons";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { MapPoint } from "./map";

export default function MapInner({height,points}:{height:number;points:MapPoint[]}) {
  const root = useRef<HTMLDivElement>(null);
  const snapshot = JSON.stringify(points);
  useEffect(() => {
    if (!root.current) return;
    const map = L.map(root.current, {scrollWheelZoom:false});
    L.tileLayer(process.env.NEXT_PUBLIC_AAMBU_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    const bounds = L.latLngBounds([]);
    for (const p of JSON.parse(snapshot) as MapPoint[]) {
      const position = L.latLng(p.latitude!, p.longitude!);
      bounds.extend(position);
      const title = document.createElement("span");
      const kind = p.kind ?? "ambulance";
      title.textContent = labels[kind] + " · " + p.label;
      L.marker(position, {icon:locationIcon(kind),title:title.textContent,riseOnHover:true})
        .bindTooltip(title,{direction:"top"}).addTo(map);
    }
    map.fitBounds(bounds,{padding:[32,32],maxZoom:15});
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(root.current);
    return () => {resize.disconnect();map.remove();};
  },[snapshot]);
  return <><div ref={root} className="leaflet-wrap" style={{height}} role="region" aria-label="Reported GPS locations" /><LocationLegend kinds={points.map(p=>p.kind ?? "ambulance")} /></>;
}
