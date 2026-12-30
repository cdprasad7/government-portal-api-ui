"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

import {
  Card,
  Status,
  Btn,
  Callout,
} from "@/components/ui";

import {
  GovMap,
  type GovMapMarker,
} from "@/components/gov-map";

import {
  fleetAPI,
  getFleetGPS,
  type FleetGPS,
} from "@/lib/gov-fleet";

import {
  getField,
  formatStatus,
  formatDate,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

function Details({
  items,
}: {
  items: [string, ReactNode][];
}) {
  return (
    <dl className="kv">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function GovAmbulanceTracking() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";

  const [vehicle, setVehicle] =
    useState<EmergencyRecord | null>(null);

  const [healthChecks, setHealthChecks] =
    useState<EmergencyRecord[]>([]);

  const [trips, setTrips] =
    useState<EmergencyRecord[]>([]);

  const [gps, setGPS] =
    useState<FleetGPS | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpsWarning, setGpsWarning] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let running = false;

    setLoading(true);
    setVehicle(null);
    setHealthChecks([]);
    setTrips([]);
    setGPS(null);
    setError("");
    setGpsWarning("");
    setLastUpdated("");

    async function load() {
      if (running || controller.signal.aborted) return;

      running = true;

      try {
        const [details, checks, allTrips] =
          await Promise.all([
            fleetAPI.ambulanceDetails(
              id,
              controller.signal
            ),

            fleetAPI.healthChecks(
              id,
              controller.signal
            ),

            fleetAPI.trips(
              controller.signal
            ),
          ]);

        const vehicleTrips = allTrips.filter(
          (trip) =>
            getField(trip, "vehicle_id", "") === id
        );

        const gpsResult = await getFleetGPS(
          vehicleTrips,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setVehicle(details);
        setHealthChecks(checks);
        setTrips(vehicleTrips);

        setGPS(
          gpsResult.locations.find(
            (item) => item.vehicleId === id
          ) ?? null
        );

        setGpsWarning(
          gpsResult.failedRequests > 0
            ? "Some GPS records could not be retrieved."
            : ""
        );

        setLastUpdated(new Date().toISOString());
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setVehicle(null);
        setHealthChecks([]);
        setTrips([]);
        setGPS(null);
        setLastUpdated("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load ambulance details."
        );
      } finally {
        running = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    const timer = window.setInterval(load, 15000);

    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [id, refreshKey]);

  if (!id) {
    return (
      <Card>
        <Callout tone="blue">
          Please select an ambulance from the Fleet
          Status and Map page.
        </Callout>

        <div style={{ marginTop: 16 }}>
          <Btn href="/fleet-map">
            Back to Fleet
          </Btn>
        </div>
      </Card>
    );
  }

  if (loading) {
    return <Card>Loading ambulance details...</Card>;
  }

  if (error || !vehicle || vehicle.id !== id) {
    return (
      <Card>
        <Callout tone="red">
          {error || "Ambulance details unavailable."}
        </Callout>

        <div style={{ marginTop: 16 }}>
          <Btn
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            Retry
          </Btn>
        </div>
      </Card>
    );
  }

  const latestCheck = [...healthChecks].sort(
    (a, b) =>
      Date.parse(
        getField(a, "inspection_date", a.created_at)
      ) -
      Date.parse(
        getField(b, "inspection_date", b.created_at)
      )
  ).pop();

  const activeTrip = trips.find((trip) =>
    [
      "assigned",
      "dispatched",
      "accepted",
      "on_trip",
      "in_transit",
      "at_hospital",
    ].includes(
      (trip.status ?? "").toLowerCase()
    )
  );

  const markers: GovMapMarker[] = gps
    ? [
        {
          id: vehicle.id,
          p: [gps.latitude, gps.longitude],
          k: "ambulance",
          t: `${vehicle.id} | Last recorded: ${formatDate(
            gps.recordedAt
          )}`,
        },
      ]
    : [];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <span style={{ color: "var(--success)" }}>
          ● Live API Connected
        </span>

        <span style={{ color: "var(--muted)" }}>
          Last updated: {formatDate(lastUpdated)}
        </span>

        <Btn
          icon="refresh"
          onClick={() =>
            setRefreshKey((value) => value + 1)
          }
        >
          Refresh
        </Btn>
      </div>

      <div className="grid g2">
        <Card
          title="Vehicle Information"
          icon="ambulance"
        >
          <Details
            items={[
              ["Ambulance ID", vehicle.id],
              [
                "Vehicle No.",
                getField(vehicle, "registration_no"),
              ],
              [
                "Type",
                getField(vehicle, "vehicle_type"),
              ],
              [
                "Service_Operator",
                getField(vehicle, "Service_Operator"),
              ],
            ]}
          />
        </Card>

        <Card title="Live Status" icon="gps">
          <Details
            items={[
              [
                "Status",
                <Status
                  v={formatStatus(
                    vehicle.status ?? "unknown"
                  )}
                />,
              ],
              ["Speed", "Not available"],
              [
                "Last Updated",
                formatDate(vehicle.updated_at),
              ],
              [
                "Current Incident",
                activeTrip
                  ? getField(
                      activeTrip,
                      "case_code",
                      activeTrip.id
                    )
                  : "No active trip found",
              ],
            ]}
          />
        </Card>

        <Card title="Crew" icon="care_team">
          <Details
            items={[
              [
                "Driver ID",
                getField(vehicle, "driver_id"),
              ],
              ["Driver Name", "Not available"],
              ["EMT", "Not available"],
              ["Contact", "Not available"],
            ]}
          />
        </Card>

        <Card
          title="Vehicle Health Checks"
          icon="settings"
        >
          <Details
            items={[
              [
                "Inspection Result",
                latestCheck ? (
                  <Status
                    v={formatStatus(
                      getField(latestCheck, "result")
                    )}
                  />
                ) : (
                  "Not available"
                ),
              ],
              [
                "Inspection Date",
                latestCheck
                  ? getField(
                      latestCheck,
                      "inspection_date"
                    )
                  : "Not available",
              ],
              [
                "Total Health Checks",
                healthChecks.length,
              ],
              [
                "Record ID",
                latestCheck?.id ?? "Not available",
              ],
            ]}
          />
        </Card>
      </div>

      <div style={{ marginTop: 16 }}>
        <Card
          title="Last Recorded GPS Location"
          icon="gps"
        >
          <GovMap fleetOnly
            height={360}
            markers={markers}
          />

          <div style={{ marginTop: 16 }}>
            <Details
              items={[
                [
                  "Latitude",
                  gps?.latitude ?? "Not available",
                ],
                [
                  "Longitude",
                  gps?.longitude ?? "Not available",
                ],
                [
                  "Last Recorded",
                  gps
                    ? formatDate(gps.recordedAt)
                    : "Not available",
                ],
                [
                  "Associated Trip",
                  gps?.tripId ?? "Not available",
                ],
                [
                  "Trip Status",
                  gps
                    ? formatStatus(
                        gps.tripStatus ?? "unknown"
                      )
                    : "Not available",
                ],
              ]}
            />
          </div>

          {gpsWarning && (
            <Callout tone="amber">
              {gpsWarning}
            </Callout>
          )}

          <Callout tone="blue">
            {gps
              ? "This location represents the latest recorded trip telemetry. It is not a confirmed current ambulance position."
              : "No GPS location is available for this ambulance."}
          </Callout>
        </Card>
      </div>
    </>
  );
}