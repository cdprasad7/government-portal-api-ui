"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Card,
  Stat,
  Status,
  DataTable,
  Callout,
  Icon,
  Btn,
} from "@/components/ui";

import {
  GovMap,
  type GovMapMarker,
} from "@/components/gov-map";

import {
  emergencyAPI,
  getField,
  getGPS,
  formatDate,
  formatStatus,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

export function GovOperationsLive() {
  const [incidents, setIncidents] =
    useState<EmergencyRecord[]>([]);

  const [fleet, setFleet] =
    useState<EmergencyRecord[]>([]);

  const [markers, setMarkers] =
    useState<GovMapMarker[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpsWarning, setGpsWarning] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [updated, setUpdated] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running) return;

      running = true;

      try {
        const [incidentResult, fleetResult] =
          await Promise.all([
            emergencyAPI.incidents(controller.signal),
            emergencyAPI.fleet(controller.signal),
          ]);

        const records = incidentResult.items;

        const nextMarkers: GovMapMarker[] = [];
        let failed = 0;

        // Fetch telemetry in small batches.
        for (let i = 0; i < records.length; i += 5) {
          if (controller.signal.aborted) return;

          const batch = records.slice(i, i + 5);

          const results = await Promise.allSettled(
            batch.map(async (trip) => {
              const telemetry =
                await emergencyAPI.telemetry(
                  trip.id,
                  controller.signal
                );

              const gps = getGPS(telemetry);

              if (!gps) return null;

              const marker: GovMapMarker = {
                id: trip.id,
                p: [gps.latitude, gps.longitude],
                k: "ambulance",
                t:
                  `${getField(trip, "case_code", trip.id)}` +
                  ` | ${getField(trip, "vehicle_id")}` +
                  ` | ${formatStatus(trip.status)}` +
                  ` | Last recorded: ${formatDate(gps.recordedAt)}`,
              };

              return marker;
            })
          );

          for (const result of results) {
            if (result.status === "fulfilled") {
              if (result.value) {
                nextMarkers.push(result.value);
              }
            } else {
              failed++;
            }
          }
        }

        if (controller.signal.aborted) return;

        setIncidents(records);
        setFleet(fleetResult.items);
        setMarkers(nextMarkers);

        setGpsWarning(
          failed > 0
            ? `GPS requests unavailable for ${failed} incident(s).`
            : ""
        );

        setUpdated(new Date().toISOString());
        setError("");

      } catch (err) {
        if (controller.signal.aborted) return;

        setIncidents([]);
        setFleet([]);
        setMarkers([]);
        setUpdated("");
        setGpsWarning("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load emergency operations."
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

  const completed = incidents.filter(
    (item) => item.status === "completed"
  ).length;

  const available = fleet.filter(
    (item) => item.status === "available"
  ).length;

  const statuses = Array.from(
    new Set(
      incidents
        .map((item) => item.status)
        .filter((item): item is string => Boolean(item))
    )
  );

  const filtered = incidents.filter((item) => {
    const query = search.trim().toLowerCase();

    const text = [
      item.id,
      getField(item, "case_code"),
      getField(item, "emergency_type"),
      getField(item, "pickup_location"),
      getField(item, "vehicle_id"),
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!query || text.includes(query)) &&
      (status === "all" || item.status === status)
    );
  });

  const filteredIds = new Set(
    filtered.map((item) => item.id)
  );


  const visibleMarkers: GovMapMarker[] = [
    ...markers.filter(marker => filteredIds.has(marker.id)),
    ...filtered.flatMap<GovMapMarker>(trip => {
      const {pickup_lat, pickup_lng} = trip.data;
      if (!validPoint(pickup_lat, pickup_lng)) return [];
      return [{id:trip.id,k:'incident',p:[Number(pickup_lat),Number(pickup_lng)],
        t:getField(trip,'case_code',trip.id) + ' · ' + formatStatus(trip.status)}];
    }),
  ];

  return (
    <>
      <div
        className="g-stats"
        style={{ marginBottom: 16 }}
      >
        <Stat
          icon="emergency"
          value={loading || error ? "N/A" : String(incidents.length)}
          label="Total Incidents"
          tone="red"
        />

        <Stat
          icon="success"
          value={loading || error ? "N/A" : String(completed)}
          label="Completed Incidents"
          tone="green"
        />

        <Stat
          icon="ambulance"
          value={loading || error ? "N/A" : String(available)}
          label="Available Ambulances"
          tone="teal"
        />

        <Stat
          icon="gps"
          value={loading || error ? "N/A" : String(markers.length)}
          label="Recorded GPS Locations"
          tone="blue"
        />
      </div>

      <div className="card g-filter">
        <div className="field">
          <label>Search Incident</label>

          <div className="input-wrap">
            <span className="lead">
              <Icon name="search" size={17} />
            </span>

            <input
              className="input"
              value={search}
              placeholder="Case ID, location or ambulance"
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>
        </div>

        <div className="field">
          <label>Incident Status</label>

          <select
            className="select"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >
            <option value="all">
              All Statuses
            </option>

            {statuses.map((item) => (
              <option key={item} value={item}>
                {formatStatus(item)}
              </option>
            ))}
          </select>
        </div>

        <div className="g-fbtn">
          <Btn
            variant="danger"
            icon="refresh"
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            Refresh
          </Btn>

          <Btn
            variant="outline"
            onClick={() => {
              setSearch("");
              setStatus("all");
            }}
          >
            Reset
          </Btn>
        </div>
      </div>

      {error && (
        <Callout tone="red" icon="warning">
          {error}
        </Callout>
      )}

      <Card
        title="Emergency Operations Map"
        icon="location"
        className="mt0"
      >
        <div
          className="row between small"
          style={{ marginBottom: 12 }}
        >
          <span>
            {loading
              ? "Loading backend data..."
              : error
              ? "API unavailable"
              : "Backend data connected"}
          </span>

          <span className="muted">
            Last updated: {formatDate(updated)}
          </span>
        </div>

        <GovMap
          height={360}
          markers={visibleMarkers}
        />

        <div className="mt">
          <Callout tone="blue" icon="location">
            Ambulance icons show the last GPS report. Select any marker for details.
          </Callout>
        </div>

        {gpsWarning && (
          <div className="mt">
            <Callout tone="amber" icon="warning">
              {gpsWarning}
            </Callout>
          </div>
        )}

        {!loading &&
          !error &&
          !visibleMarkers.some(m => m.k==="ambulance") && (
            <p className="small muted">
              No GPS locations available for
              the selected incidents.
            </p>
          )}
      </Card>

      <Card
        title="Emergency Incident Monitoring"
        icon="emergency"
        className="mt"
      >
        {loading ? (
          <p>Loading incidents...</p>
        ) : error ? (
          <p>Incident records unavailable.</p>
        ) : filtered.length === 0 ? (
          <p>No matching incidents found.</p>
        ) : (
          <DataTable
            pageSize={10}
            head={[
              "Case ID",
              "Emergency Type",
              "Pickup Location",
              "Ambulance",
              "Status",
              "GPS Record",
              "Actions",
            ]}
            rows={filtered.map((item) => [
              getField(item, "case_code", item.id),

              formatStatus(
                getField(item, "emergency_type")
              ),

              getField(item, "pickup_location"),

              getField(item, "vehicle_id"),

              <Status
                key={`${item.id}-status`}
                v={formatStatus(item.status)}
              />,

              markers.some(
                (marker) => marker.id === item.id
              )
                ? "Recorded"
                : "Unavailable",

              <span
                key={`${item.id}-view`}
                className="g-act"
              >
                <Link
                  href={
                    `/incident-details?id=` +
                    encodeURIComponent(item.id)
                  }
                  title="View incident"
                  aria-label="View incident"
                >
                  <Icon name="eye" size={17} />
                </Link>
              </span>,
            ])}
          />
        )}
      </Card>
    </>
  );
}
function validPoint(a: unknown, b: unknown) {
  const numeric = (v: unknown) => typeof v === 'number' || (typeof v === 'string' && !!v.trim());
  return numeric(a) && numeric(b) && Math.abs(Number(a)) <= 90 && Math.abs(Number(b)) <= 180 && (Number(a)!==0 || Number(b)!==0);
}
