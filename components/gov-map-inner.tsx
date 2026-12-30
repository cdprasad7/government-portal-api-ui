"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import type { GovMapMarker } from "./gov-map";

import {hospitalPins,labels, locationIcon, LocationLegend} from "./location-icons";

export default function GovMapInner({
  height,
  incidentIds,
  markers = [],
}: {
  height: number;
  incidentIds?: string[];
  markers?: GovMapMarker[];
}) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fittedRef = useRef("");

  useEffect(() => {
    if (!el.current) return;

    const map = L.map(el.current, {
      center: [22.5, 79],
      zoom: 4,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    mapRef.current = map;

    L.tileLayer(process.env.NEXT_PUBLIC_AAMBU_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    L.control.scale({
      imperial: false,
      position: "bottomleft",
    }).addTo(map);

    map.on("focus", () =>
      map.scrollWheelZoom.enable()
    );

    map.on("blur", () =>
      map.scrollWheelZoom.disable()
    );

    layerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      fittedRef.current = "";
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;

    if (!map || !layer) return;

    layer.clearLayers();

    const validMarkers = markers.filter((marker) => {
      const [lat, lng] = marker.p;

      return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180 &&
        (
          marker.k !== "incident" ||
          !incidentIds ||
          incidentIds.includes(marker.id)
        )
      );
    });

    const positions = new Set<string>();
    const shared = new Set<string>();
    for (const m of validMarkers) {
      const key = m.p.join(',');
      if (positions.has(key)) shared.add(key);
      positions.add(key);
    }
    validMarkers.forEach((marker) => {
      if(marker.k==="hospital")return;
      const icon = locationIcon(marker.k);
      if (shared.has(marker.p.join(','))) icon.options.iconAnchor =
        marker.k === "ambulance" ? [54,18] : [18,54];
      const popup = document.createElement("div");
      popup.textContent = labels[marker.k] + " · " + marker.t;

      L.marker(marker.p, {icon, title:popup.textContent, riseOnHover:true})
        .addTo(layer)
        .bindPopup(popup);
    });

    const visibleIds = validMarkers.map(m=>m.k+":"+m.id+(m.k==="hospital"?m.p.join(","):"")).sort().join("|");
    if (visibleIds && visibleIds !== fittedRef.current) {
      const bounds = L.latLngBounds(
        validMarkers.map((marker) => marker.p)
      );

      map.fitBounds(bounds, {
        padding: [45, 54],
        maxZoom: 13,
      });

    }
    fittedRef.current = visibleIds;
    const hospitalLayer=L.layerGroup().addTo(layer);
    return hospitalPins(map,hospitalLayer,validMarkers.filter(m=>m.k==="hospital").map(m=>({p:m.p,name:m.t})));
  }, [markers, incidentIds]);

  useEffect(() => {
    mapRef.current?.invalidateSize();
  }, [height]);

  return (
    <><div
      ref={el}
      className="leaflet-wrap"
      style={{ height }}
      role="region"
      aria-label="Emergency operations location map"
      tabIndex={0}
    />
    <LocationLegend kinds={markers.filter(m=>m.k!=="incident" || !incidentIds || incidentIds.includes(m.id)).map(m=>m.k)} /></>
  );
}