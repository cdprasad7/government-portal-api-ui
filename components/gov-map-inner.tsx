"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import type { GovMapMarker } from "./gov-map";

const COLOR = {
  incident: "#E5192D",
  ambulance: "#0E7C45",
  hospital: "#1D7FD6",
} as const;

const GLYPH = {
  incident: "!",
  ambulance: "🚑",
  hospital: "+",
} as const;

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
  const fittedRef = useRef(false);

  useEffect(() => {
    if (!el.current) return;

    const map = L.map(el.current, {
      center: [23.6, 88.0],
      zoom: 7,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    mapRef.current = map;

 const street = L.tileLayer(
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }
);

    const satellite = L.tileLayer(
      "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        attribution:
          "Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      }
    );

    satellite.addTo(map);

    L.control.layers(
      {
        Satellite: satellite,
        Street: street,
      },
      undefined,
      {
        collapsed: false,
        position: "topright",
      }
    ).addTo(map);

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
      fittedRef.current = false;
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

    validMarkers.forEach((marker) => {
      const icon = L.divIcon({
        className: "",
        iconSize: [30, 36],
        iconAnchor: [15, 34],
        html: `<div class="gm-pin" style="--c:${COLOR[marker.k]}"><span>${GLYPH[marker.k]}</span></div>`,
      });

      const popup = document.createElement("div");
      popup.textContent = marker.t;

      L.marker(marker.p, { icon })
        .addTo(layer)
        .bindPopup(popup);
    });

    if (
      validMarkers.length > 0 &&
      !fittedRef.current
    ) {
      const bounds = L.latLngBounds(
        validMarkers.map((marker) => marker.p)
      );

      map.fitBounds(bounds, {
        padding: [35, 35],
        maxZoom: 13,
      });

      fittedRef.current = true;
    }
  }, [markers, incidentIds]);

  useEffect(() => {
    mapRef.current?.invalidateSize();
  }, [height]);

  return (
    <div
      ref={el}
      className="leaflet-wrap"
      style={{ height }}
      role="region"
      aria-label="Emergency operations location map"
      tabIndex={0}
    />
  );
}