"use client";

import { useEffect, useState } from "react";

import {
  GovMap,
  type GovMapMarker,
} from "@/components/gov-map";

import { Callout } from "@/components/ui";

import {
  fleetAPI,
  getFleetGPS,
  type FleetGPS,
} from "@/lib/gov-fleet";

import {
  formatDate,
  formatStatus,
} from "@/lib/gov-emergency";

export function GovDashboardMap({ ambulances, fleetLoading }: { ambulances: { id: string }[] | null; fleetLoading: boolean }) {
  const [locations, setLocations] = useState<
    FleetGPS[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running || controller.signal.aborted) {
        return;
      }
      if (!ambulances) {
        setLocations([]);
        setError(fleetLoading ? "" : "Ambulance list is unavailable.");
        setLoading(fleetLoading);
        return;
      }

      running = true;

      try {
        const trips = await fleetAPI.trips(controller.signal);

        const result = await getFleetGPS(
          trips,
          controller.signal
        );

        if (controller.signal.aborted) return;

        const vehicleIds = new Set(
          ambulances.map((vehicle) => vehicle.id)
        );

        setLocations(
          result.locations.filter((gps) =>
            vehicleIds.has(gps.vehicleId)
          )
        );

        setWarning(
          result.failedRequests > 0
            ? `${result.failedRequests} GPS requests could not be retrieved.`
            : ""
        );

        setLastUpdated(new Date().toISOString());
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setLocations([]);
        setLastUpdated("");
        setWarning("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve GPS locations."
        );
      } finally {
        running = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    const timer = window.setInterval(
      load,
      15000
    );

    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [ambulances, fleetLoading]);

  const markers: GovMapMarker[] = locations.map(
    (gps) => ({
      id: gps.vehicleId,

      p: [gps.latitude, gps.longitude],

      k: "ambulance",

      t: `${gps.vehicleId} | Last recorded: ${formatDate(
        gps.recordedAt
      )} | Trip: ${formatStatus(
        gps.tripStatus ?? "unknown"
      )}`,
    })
  );

  return (
    <>
      <GovMap
        height={280}
        markers={markers}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          marginTop: 12,
          fontSize: 12,
          color: "var(--muted)",
        }}
      >
        <span>
          {loading
            ? "Loading GPS records..."
            : error
            ? "GPS data unavailable"
            : `Recorded GPS locations: ${markers.length}`}
        </span>

        <span>
          {lastUpdated
            ? `Last refreshed: ${formatDate(lastUpdated)}`
            : ""}
        </span>
      </div>

      {error && (
        <Callout tone="red">
          {error}
        </Callout>
      )}

      {warning && (
        <Callout tone="amber">
          {warning}
        </Callout>
      )}

      {!loading &&
        !error &&
        markers.length === 0 && (
          <Callout tone="blue">
            No recorded GPS locations available.
          </Callout>
        )}

      <p
        style={{
          fontSize: 12,
          color: "var(--muted)",
          marginTop: 8,
        }}
      >
        Locations represent last recorded trip
        telemetry, not confirmed current ambulance
        positions.
      </p>
    </>
  );
}
