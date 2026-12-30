"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Card,
  Icon,
  Stat,
  Status,
  Btn,
  Callout,
  Field,
  Select,
} from "@/components/ui";

import {
  GovMap,
  type GovMapMarker,
} from "@/components/gov-map";

import {
  fleetAPI,
  getFleetStats,
  getFleetGPS,
  type FleetGPS,
} from "@/lib/gov-fleet";

import {
  getField,
  formatStatus,
  formatDate,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

export function GovFleetLive() {
  const [ambulances, setAmbulances] = useState<
    EmergencyRecord[]
  >([]);

  const [locations, setLocations] = useState<
    FleetGPS[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpsWarning, setGpsWarning] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const [status, setStatus] = useState("All");
  const [vehicleType, setVehicleType] =
    useState("All Types");

  const [appliedStatus, setAppliedStatus] =
    useState("All");

  const [appliedType, setAppliedType] =
    useState("All Types");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running || controller.signal.aborted) return;

      running = true;

      try {
        const vehicles = await fleetAPI.ambulances(
          controller.signal
        );

        const trips = await fleetAPI.trips(
          controller.signal
        );

        const gps = await getFleetGPS(
          trips,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setAmbulances(vehicles);
        setLocations(gps.locations);

        setGpsWarning(
          gps.failedRequests > 0
            ? `${gps.failedRequests} GPS requests could not be retrieved.`
            : ""
        );

        setError("");
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        if (controller.signal.aborted) return;

        setAmbulances([]);
        setLocations([]);
        setLastUpdated("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load ambulance fleet."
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
  }, [refreshKey]);

  const stats = getFleetStats(ambulances);

  const filtered = ambulances.filter((vehicle) => {
    const currentStatus = (
      vehicle.status ?? ""
    ).toLowerCase();

    const currentType = getField(
      vehicle,
      "vehicle_type",
      ""
    );

    const statusGroups: Record<string, string[]> = {
      Available: ["available"],
      "On Trip": [
        "on_trip",
        "in_transit",
        "dispatched",
      ],
      "At Hospital": ["at_hospital"],
      Maintenance: [
        "maintenance",
        "under_maintenance",
      ],
    };

    const statusMatches =
      appliedStatus === "All" ||
      (
        statusGroups[appliedStatus] ?? []
      ).includes(currentStatus);

    const typeMatches =
      appliedType === "All Types" ||
      currentType.toUpperCase() ===
        appliedType.toUpperCase();

    return statusMatches && typeMatches;
  });

  const markers: GovMapMarker[] = locations
    .filter((gps) =>
      filtered.some(
        (vehicle) => vehicle.id === gps.vehicleId
      )
    )
    .map((gps) => ({
      id: gps.vehicleId,
      p: [gps.latitude, gps.longitude],
      k: "ambulance",
      t: `${gps.vehicleId} | Last recorded: ${formatDate(
        gps.recordedAt
      )} | Trip: ${formatStatus(
        gps.tripStatus ?? "unknown"
      )}`,
    }));

  function applyFilters() {
    setAppliedStatus(status);
    setAppliedType(vehicleType);
  }

  function resetFilters() {
    setStatus("All");
    setVehicleType("All Types");
    setAppliedStatus("All");
    setAppliedType("All Types");
  }

  function statValue(value: number) {
    return loading || error ? "—" : value;
  }

  return (
    <>
      {error ? (
        <Callout tone="red" icon="warning">
          {error}
        </Callout>
      ) : (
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
            {loading
              ? "Connecting to backend..."
              : "● Live API Connected"}
          </span>

          <span style={{ color: "var(--muted)" }}>
            {lastUpdated
              ? `Last updated: ${formatDate(lastUpdated)}`
              : ""}
          </span>

          <Btn
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            Refresh
          </Btn>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <Stat
          icon="ambulance"
          value={statValue(stats.total)}
          label="Total Fleet"
          tone="teal"
        />

        <Stat
          icon="success"
          value={statValue(stats.available)}
          label="Available"
          tone="green"
        />

        <Stat
          icon="gps"
          value={statValue(stats.onTrip)}
          label="On Trip"
          tone="blue"
        />

        <Stat
          icon="hospital"
          value={statValue(stats.atHospital)}
          label="At Hospital"
          tone="purple"
        />

        <Stat
          icon="settings"
          value={statValue(stats.maintenance)}
          label="Maintenance"
          tone="amber"
        />
      </div>

 <Card>
  <div
    style={{
      display: "grid",
      gridTemplateColumns:
        "repeat(auto-fit, minmax(200px, 1fr))",
      gap: 16,
      alignItems: "end",
    }}
  >
    <Field label="District">
      <Select
        options={["All Districts"]}
        value="All Districts"
        disabled
        title="District assignment is unavailable in the ambulance API"
      />
    </Field>

    <Field label="Operational Status">
      <Select
        options={[
          "All",
          "Available",
          "On Trip",
          "At Hospital",
          "Maintenance",
        ]}
        value={status}
        onChange={(event) =>
          setStatus(event.target.value)
        }
      />
    </Field>

    <Field label="Ambulance Type">
      <Select
        options={[
          "All Types",
          "BLS",
          "ALS",
          "ICU",
        ]}
        value={vehicleType}
        onChange={(event) =>
          setVehicleType(event.target.value)
        }
      />
    </Field>

    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Btn
        variant="danger"
        icon="filter"
        onClick={applyFilters}
      >
        Apply Filters
      </Btn>

      <Btn
        variant="outline"
        icon="refresh"
        onClick={resetFilters}
      >
        Reset
      </Btn>
    </div>
  </div>
</Card>

      <div style={{ marginTop: 16 }}>
        <Card title="Ambulance Fleet Map" icon="gps">
          <GovMap fleetOnly
            height={360}
            markers={markers}
          />

          <div
            style={{
              marginTop: 12,
              color: "var(--muted)",
            }}
          >
            Recorded GPS locations: {markers.length}
          </div>

          <p style={{ color: "var(--muted)" }}>
            Locations represent the latest recorded
            telemetry from accessible trips, not
            confirmed current ambulance positions.
          </p>

          {gpsWarning && (
            <Callout tone="amber">
              {gpsWarning}
            </Callout>
          )}

          {!loading &&
            !error &&
            markers.length === 0 && (
              <Callout tone="blue">
                No recorded GPS locations available
                for the selected ambulances.
              </Callout>
            )}
        </Card>
      </div>

      <div style={{ marginTop: 16 }}>
        <Card title="Ambulance Fleet Records" icon="ambulance">
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                whiteSpace: "nowrap",
              }}
            >
              <thead>
                <tr>
                  {[
                    "S. No.",
                    "Ambulance ID",
                    "Vehicle No.",
                    "Type",
                    "District",
                    "Base Hospital",
                    "Driver",
                    "Status",
                    "GPS",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: 12,
                        textAlign: "left",
                        borderBottom:
                          "1px solid var(--border, #ddd)",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filtered.map((vehicle, serial) => {
                  const gps = locations.find(
                    (item) =>
                      item.vehicleId === vehicle.id
                  );

                  const cells = [
                    vehicle.id,
                    getField(vehicle, "registration_no"),
                    getField(vehicle, "vehicle_type"),
                    getField(vehicle, "district_id"),
                    getField(vehicle, "hospital_id"),
                    getField(vehicle, "driver_id"),
                  ];

                  return (
                    <tr key={vehicle.id}>
                      <td style={{ padding: 12 }}>{serial + 1}</td>
                      {cells.map((value, index) => (
                        <td
                          key={index}
                          style={{
                            padding: 12,
                            borderBottom:
                              "1px solid var(--border, #ddd)",
                          }}
                        >
                          {value}
                        </td>
                      ))}

                      <td style={{ padding: 12 }}>
                        <Status
                          v={formatStatus(
                            vehicle.status ?? "unknown"
                          )}
                        />
                      </td>

                      <td style={{ padding: 12 }}>
                        {gps
                          ? "Recorded"
                          : "Not available"}
                      </td>

                      <td style={{ padding: 12 }}>
                        <Link
                          className="link"
                          aria-label="View ambulance tracking"
                          title="View ambulance tracking"
                          href={`/ambulance-tracking?id=${encodeURIComponent(
                            vehicle.id
                          )}`}
                        >
                          <Icon name="eye" size={18} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      style={{
                        padding: 24,
                        textAlign: "center",
                      }}
                    >
                      {loading
                        ? "Loading ambulances..."
                        : error
                        ? "Fleet data unavailable."
                        : "No ambulances found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}