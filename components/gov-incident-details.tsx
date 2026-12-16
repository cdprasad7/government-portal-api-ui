"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  Card,
  DataTable,
  Status,
  Callout,
} from "@/components/ui";

import {
  emergencyAPI,
  getField,
  getGPS,
  formatDate,
  formatStatus,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

type IncidentDetails = {
  trip: EmergencyRecord;
  stages: EmergencyRecord[] | null;
  escalations: EmergencyRecord[] | null;
  reassignments: EmergencyRecord[] | null;
  telemetry: EmergencyRecord | null;
  telemetryAvailable: boolean;
};

export function GovIncidentDetails() {
  const params = useSearchParams();
  const id = params.get("id") || "";

  const [details, setDetails] =
    useState<IncidentDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [optionalLoading, setOptionalLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    setDetails(null);
    setError("");
    setLoading(true);
    setOptionalLoading(true);
    setLastUpdated("");

    if (!id) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let running = false;

    async function load() {
      if (running) return;

      running = true;

      try {
        const trip = await emergencyAPI.tripDetails(id, controller.signal);
        if (controller.signal.aborted) return;
        setDetails(previous => previous?.trip.id === id ? { ...previous, trip } : { trip, stages: null, escalations: null, reassignments: null, telemetry: null, telemetryAvailable: false });
        setError("");
        setLastUpdated(new Date().toISOString());
        setLoading(false);
        const [stages, escalations, reassignments, telemetry] = await Promise.allSettled([
          emergencyAPI.stages(
            id,
            controller.signal
          ),
          emergencyAPI.escalations(
            id,
            controller.signal
          ),
          emergencyAPI.reassignments(
            id,
            controller.signal
          ),
          emergencyAPI.telemetry(
            id,
            controller.signal
          ),
        ]);

        if (controller.signal.aborted) return;

        setDetails({
          trip,
          stages: stages.status === "fulfilled" ? stages.value : null,
          escalations: escalations.status === "fulfilled" ? escalations.value : null,
          reassignments: reassignments.status === "fulfilled" ? reassignments.value : null,
          telemetry: telemetry.status === "fulfilled" ? telemetry.value : null,
          telemetryAvailable: telemetry.status === "fulfilled",
        });
        setOptionalLoading(false);

        setError("");
        setLastUpdated(new Date().toISOString());

      } catch (err) {
        if (controller.signal.aborted) return;

        setDetails(null);
        setLastUpdated("");

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load incident details."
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
  }, [id]);

  if (!id) {
    return (
      <Card title="Select an Incident" icon="records">
        <p>Please select an incident from the list.</p>

        <Link
          href="/incidents"
          className="btn btn-outline"
        >
          Back to Incidents
        </Link>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card title="Incident Details" icon="records">
        Loading incident information...
      </Card>
    );
  }

  if (error || !details || details.trip.id !== id) {
    return (
      <Card title="Incident Details" icon="warning">
        <Callout tone="red" icon="warning">
          {error || "Incident information unavailable."}
        </Callout>

        <Link
          href="/incidents"
          className="btn btn-outline"
        >
          Back to Incidents
        </Link>
      </Card>
    );
  }

  const {
    trip,
    stages,
    escalations,
    reassignments,
    telemetry,
    telemetryAvailable,
  } = details;

  const gps = getGPS(telemetry);

  const sections = [
    {
      title: "Incident Information",
      icon: "emergency",
      items: [
        ["Case ID", getField(trip, "case_code")],
        ["Trip ID", trip.id],
        [
          "Emergency Type",
          formatStatus(
            getField(trip, "emergency_type")
          ),
        ],
        ["Created At", formatDate(trip.created_at)],
        ["Updated At", formatDate(trip.updated_at)],
      ],
    },
    {
      title: "Patient Information",
      icon: "care_team",
      items: [
        ["Patient Name", getField(trip, "patient_name")],
        ["Pickup Location", getField(trip, "pickup_location")],
        ["Patient Age", getField(trip, "patient_age")],
        ["Gender", getField(trip, "gender")],
        ["Contact Number", getField(trip, "patient_phone")],
      ],
    },
    {
      title: "Ambulance Assignment",
      icon: "ambulance",
      items: [
        ["Ambulance ID", getField(trip, "vehicle_id")],
        ["Driver ID", getField(trip, "driver_id")],
        ["Driver Name", getField(trip, "driver_name")],
        ["Driver Contact", getField(trip, "driver_phone")],
      ],
    },
    {
      title: "Hospital Information",
      icon: "hospital",
      items: [
        ["Hospital ID", getField(trip, "hospital_id")],
        ["Hospital Name", getField(trip, "hospital_name")],
        ["Department", getField(trip, "department")],
        ["Handover Status", getField(trip, "handover_status")],
      ],
    },
  ];

  return (
    <>
      <div
        className="row between"
        style={{ marginBottom: 16, flexWrap: "wrap", gap: 10 }}
      >
        <Link
          href="/incidents"
          className="btn btn-outline"
        >
          Back to Incidents
        </Link>

        <Status v={formatStatus(trip.status)} />

        <span className="small muted">
          Last updated: {formatDate(lastUpdated)}
        </span>
      </div>

      <div className="grid g2" style={{ gap: 16 }}>
        {sections.map((section) => (
          <Card
            key={section.title}
            title={section.title}
            icon={section.icon}
          >
            <dl className="kv">
              {section.items.map(([label, value]) => (
                <div
                  key={label}
                  style={{ display: "contents" }}
                >
                  <dt>{label}</dt>
                  <dd style={{ overflowWrap: "anywhere" }}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </div>

      <Card
        title="Emergency Response Timeline"
        icon="records"
        className="mt"
      >
        {stages === null ? <p>{optionalLoading ? "Loading response stages..." : "Response stages could not be loaded."}</p> : stages.length === 0 ? (
          <p>No response stages recorded.</p>
        ) : (
          <DataTable
            pageSize={10}
            head={[
              "Stage ID",
              "Response Stage",
              "Occurred At",
            ]}
            rows={stages.map((stage) => [
              stage.id,
              formatStatus(getField(stage, "stage")),
              formatDate(
                getField(
                  stage,
                  "occurred_at",
                  stage.created_at
                )
              ),
            ])}
          />
        )}
      </Card>

      <Card
        title="Escalation History"
        icon="warning"
        className="mt"
      >
        {escalations === null ? <p>{optionalLoading ? "Loading escalation history..." : "Escalation history could not be loaded."}</p> : escalations.length === 0 ? (
          <p>No escalation records available.</p>
        ) : (
          <DataTable
            pageSize={10}
            head={[
              "Record ID",
              "Record Type",
              "Details",
              "Recorded At",
            ]}
            rows={escalations.map((item) => [
              item.id,
              formatStatus(
                getField(item, "record_type")
              ),
              getField(item, "details"),
              formatDate(item.created_at),
            ])}
          />
        )}
      </Card>

      <Card
        title="Ambulance Reassignment History"
        icon="ambulance"
        className="mt"
      >
        {reassignments === null ? <p>{optionalLoading ? "Loading reassignment history..." : "Reassignment history could not be loaded."}</p> : reassignments.length === 0 ? (
          <p>No reassignment records available.</p>
        ) : (
          <DataTable
            pageSize={10}
            head={[
              "Record ID",
              "Reassignment Reason",
              "Recorded At",
            ]}
            rows={reassignments.map((item) => [
              item.id,
              getField(item, "reassignment_reason"),
              formatDate(item.created_at),
            ])}
          />
        )}
      </Card>

      <Card
        title="Last Recorded GPS Location"
        icon="gps"
        className="mt"
      >
        {!telemetryAvailable ? <p>{optionalLoading ? "Loading GPS data..." : "GPS data could not be loaded."}</p> : gps ? (
          <>
            <dl className="kv">
              <dt>Latitude</dt>
              <dd>{gps.latitude}</dd>

              <dt>Longitude</dt>
              <dd>{gps.longitude}</dd>

              <dt>Recorded At</dt>
              <dd>{formatDate(gps.recordedAt)}</dd>

              <dt>Location Status</dt>
              <dd>Last recorded location</dd>
            </dl>

            <div className="mt">
              <Callout tone="blue" icon="location">
                This is the last recorded trip location.
                It does not confirm the current ambulance
                position.
              </Callout>
            </div>
          </>
        ) : (
          <Callout tone="blue" icon="location">
            GPS coordinates are not available.
          </Callout>
        )}
      </Card>
    </>
  );
}
