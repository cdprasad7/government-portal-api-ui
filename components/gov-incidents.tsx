"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Card,
  DataTable,
  Icon,
  Stat,
  Status,
  Btn,
} from "@/components/ui";

import {
  emergencyAPI,
  getField,
  formatDate,
  formatStatus,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

export function GovIncidents() {
  const [records, setRecords] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [emergencyType, setEmergencyType] = useState("all");
  const [lastUpdated, setLastUpdated] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running) return;
      running = true;

      try {
        const result = await emergencyAPI.incidents(
          controller.signal
        );

        if (controller.signal.aborted) return;

        setRecords(result.items);
        setError("");
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        if (controller.signal.aborted) return;

        setRecords([]);
        setLastUpdated("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load emergency incidents."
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

  const statuses = Array.from(
    new Set(
      records
        .map((record) => record.status)
        .filter((value): value is string => Boolean(value))
    )
  );

  const emergencyTypes = Array.from(
    new Set(
      records
        .map((record) =>
          getField(record, "emergency_type", "")
        )
        .filter(Boolean)
    )
  );

  const filtered = records.filter((record) => {
    const query = search.trim().toLowerCase();

    const searchable = [
      record.id,
      getField(record, "case_code"),
      getField(record, "patient_name"),
      getField(record, "pickup_location"),
      getField(record, "vehicle_id"),
      getField(record, "hospital_id"),
      getField(record, "emergency_type"),
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!query || searchable.includes(query)) &&
      (status === "all" || record.status === status) &&
      (
        emergencyType === "all" ||
        getField(record, "emergency_type") === emergencyType
      )
    );
  });

  const completed = records.filter(
    (record) => record.status === "completed"
  ).length;

  const cancelled = records.filter(
    (record) => record.status === "cancelled"
  ).length;

  const other = records.length - completed - cancelled;

  return (
    <>
      <div className="g-stats" style={{ marginBottom: 16 }}>
        <Stat
          icon="emergency"
          value={String(records.length)}
          label="Total Incidents"
          tone="red"
        />

        <Stat
          icon="ambulance"
          value={String(other)}
          label="Other Incident Statuses"
          tone="teal"
        />

        <Stat
          icon="success"
          value={String(completed)}
          label="Completed Incidents"
          tone="green"
        />

        <Stat
          icon="warning"
          value={String(cancelled)}
          label="Cancelled Incidents"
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
              placeholder="Case ID, patient or location"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>Emergency Type</label>

          <select
            className="select"
            value={emergencyType}
            onChange={(e) =>
              setEmergencyType(e.target.value)
            }
          >
            <option value="all">All Types</option>

            {emergencyTypes.map((type) => (
              <option key={type} value={type}>
                {formatStatus(type)}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Incident Status</label>

          <select
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>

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
              setEmergencyType("all");
            }}
          >
            Reset
          </Btn>
        </div>
      </div>

      <Card>
        <div className="row between g-tt">
          <b>
            Total Records:{" "}
            <span style={{ color: "var(--emergency)" }}>
              {filtered.length}
            </span>
          </b>

          <span className="small muted">
            {loading
              ? "Connecting to API..."
              : error
              ? "API unavailable"
              : `Last updated: ${formatDate(lastUpdated)}`}
          </span>
        </div>

        {error ? (
          <div style={{ padding: 20 }} role="alert">
            {error}
          </div>
        ) : loading ? (
          <div style={{ padding: 20 }}>
            Loading emergency incidents...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 20 }}>
            No matching incidents found.
          </div>
        ) : (
          <DataTable
            pageSize={10}
            head={[
              "Case ID",
              "Emergency Type",
              "Patient Name",
              "Pickup Location",
              "Ambulance",
              "Hospital",
              "Status",
              "Created At",
              "Actions",
            ]}
            rows={filtered.map((record) => [
              getField(record, "case_code", record.id),

              formatStatus(
                getField(record, "emergency_type")
              ),

              getField(record, "patient_name"),

              getField(record, "pickup_location"),

              getField(record, "vehicle_id"),

              getField(record, "hospital_id"),

              <Status
                key={`${record.id}-status`}
                v={formatStatus(record.status)}
              />,

              formatDate(record.created_at),

              <span
                className="g-act"
                key={`${record.id}-action`}
              >
                <Link
                  href={
                    `/incident-details?id=` +
                    encodeURIComponent(record.id)
                  }
                  aria-label="View incident details"
                  title="View details"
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