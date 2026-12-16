
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Bar,
  Card,
  DataTable,
  Icon,
  PageHead,
  Stat,
  Status,
} from "@/components/ui";

import { Donut } from "@/components/charts";
import { useGovPopup } from "@/components/gov-popups";
import { useGovernmentLive } from "@/lib/gov-live";
import { GovDashboardMap } from "@/components/gov-dashboard-map";
import { sessionFetch } from "@/lib/session";

type Notification = { id: string; status: string; data: { title?: string; body?: string }; created_at: string };

export default function Dashboard() {
  const { show } = useGovPopup();
  const [notifications, setNotifications] = useState<Notification[] | null>(null);
  const [notificationError, setNotificationError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await sessionFetch("/api/bridge/notifications", { signal: controller.signal });
        if (!response.ok) throw new Error(`Unable to load alerts (${response.status}).`);
        const result: unknown = await response.json();
        if (!Array.isArray(result)) throw new Error("Unexpected alerts response.");
        if (!controller.signal.aborted) { setNotifications(result as Notification[]); setNotificationError(""); }
      } catch (error) { if (!controller.signal.aborted) setNotificationError(error instanceof Error ? error.message : "Unable to load alerts."); }
    }
    void load();
    const timer = window.setInterval(load, 15000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  const {
    data,
    loading,
    error,
    lastUpdated,
  } = useGovernmentLive();

  const ambulances = data?.ambulances ?? [];
  const hospitals = data?.hospitals ?? [];
  const incidents = data?.incidents ?? [];

  const today = new Date().toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  );

  const todayIncidents = incidents.filter(
    (item) =>
      new Date(item.created_at).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }
      ) === today
  ).length;

  const countStatus = (...statuses: string[]) =>
    ambulances.filter((item) =>
      statuses.includes(item.status.toLowerCase())
    ).length;

  const available = countStatus("available");

  const onTrip = countStatus(
    "on_trip",
    "in_transit",
    "dispatched"
  );

  const atHospital = countStatus("at_hospital");

  const maintenance = countStatus(
    "maintenance",
    "under_maintenance"
  );

  const activeAmbulances =
    available + onTrip + atHospital;

  const other =
    ambulances.length -
    activeAmbulances -
    maintenance;

  const bedValues = hospitals.map(
    (item) => item.data.available_beds
  );

  const bedsKnown = bedValues.every(
    (value) => typeof value === "number"
  );

  const availableBeds = bedValues.reduce<number>(
    (total, value) =>
      total +
      (typeof value === "number" ? value : 0),
    0
  );
  const reportedCount = (field: "icu_total" | "icu_available") => {
    const values = hospitals.map((hospital) => hospital.data[field]).filter((value): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0);
    return { count: values.length, total: values.length ? values.reduce((sum, value) => sum + value, 0) : null };
  };
  const icuTotal = reportedCount("icu_total");
  const icuAvailable = reportedCount("icu_available");

  const LIVE: [string, number, string][] = [
    ["On Trip", onTrip, "#16A34A"],
    ["Available", available, "#2563EB"],
    ["At Hospital", atHospital, "#F59E0B"],
    ["Maintenance", maintenance, "#94A3B8"],
  ];

  if (other > 0) {
    LIVE.push(["Other", other, "#64748B"]);
  }

  const display = (value: number, available = Boolean(data)) =>
    available ? value.toLocaleString("en-IN") : "—";

  return (
    <>
      <PageHead
        title="State Government Dashboard"
        sub="Live Overview – Emergency Response, Ambulance Fleet & Hospital Readiness"
        icon="dashboard"
        actions={
          <>
            <span className="pill">{today}</span>

            <button
              className="btn btn-outline btn-sm"
              onClick={() => show("critical")}
            >
              Preview critical alert
            </button>
          </>
        }
      />

      <div
        className="row between small"
        style={{
          marginBottom: 12,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span
          style={{
            color: error
              ? "var(--emergency)"
              : "var(--success)",
          }}
        >
          {loading
            ? "Connecting to backend..."
            : error
            ? "API connection issue"
            : "● Live API Connected"}
        </span>

        <span>
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString("en-IN")}`
            : "Waiting for data"}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: 12,
            marginBottom: 12,
            color: "var(--emergency)",
          }}
        >
          {error}

          {data && " — Other sections show data from the latest successful requests."}

          {error.includes("Session expired") && (
            <>
              {" "}
              <Link className="link" href="/login">
                Login again
              </Link>
            </>
          )}
        </div>
      )}

      <div className="g-stats">
        <Stat
          icon="emergency"
          value={display(todayIncidents, data?.incidents != null)}
          label="Emergency Incidents (Today)"
          tone="red"
        />

        <Stat
          icon="ambulance"
          value={
            <>
              {display(activeAmbulances, data?.ambulances != null)}
              <small className="of">
                {" / "}
                {display(ambulances.length, data?.ambulances != null)}
              </small>
            </>
          }
          label="Active Ambulances"
          tone="teal"
        />

        <Stat
          icon="hospital"
          value={display(hospitals.length, data?.hospitals != null)}
          label="Registered Hospitals"
          tone="blue"
        />

        <Stat
          icon="beds"
          value={
            bedsKnown && data?.hospitals != null
              ? display(availableBeds)
              : "N/A"
          }
          label="Total Beds Available"
          tone="green"
        />

        <Stat
          icon="vitals"
          value={data?.hospitals != null && icuAvailable.total !== null ? display(icuAvailable.total) : "N/A"}
          label="Reported ICU Beds Available"
          delta={data?.hospitals != null ? `${icuAvailable.count} of ${hospitals.length} hospitals report availability` : undefined}
          tone="purple"
        />
      </div>

      <div className="g-row g3">
<Card
  title="Live Emergency Map"
  icon="location"
  action={
    <Link
      className="link"
      href="/live-operations"
    >
      Expand →
    </Link>
  }
>
  <GovDashboardMap ambulances={data?.ambulances ?? null} fleetLoading={loading} />
</Card>

        <Card
          title="Live Status"
          icon="notifications"
        >
          <div
            className="row"
            style={{
              alignItems: "center",
              gap: 18,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {data?.ambulances && ambulances.length > 0 ? (
              <Donut
                size={150}
                stroke={26}
                segments={LIVE.map(
                  ([l, v, c]) => ({ v, c, l })
                )}
                center={{
                  big: String(activeAmbulances),
                  small: "Active Ambulances",
                }}
              />
            ) : (
              <span>No fleet data available</span>
            )}

            <ul
              className="col small"
              style={{
                gap: 8,
                listStyle: "none",
              }}
            >
              {LIVE.map(([l, v, c]) => (
                <li
                  key={l}
                  className="row between"
                  style={{ gap: 18 }}
                >
                  <span>
                    <i
                      className="dotc2"
                      style={{ background: c }}
                    />
                    {l}
                  </span>

                  <b>{display(v, data?.ambulances != null)}</b>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card
          title="Hospital Capacity"
          icon="beds"
        >
          <div
            className="col"
            style={{ gap: 12 }}
          >
            <div className="cap">
              <div className="row between">
                <b>Available Beds</b>
                <span>
                  <b>
                    {bedsKnown && data?.hospitals != null
                      ? display(availableBeds)
                      : "N/A"}
                  </b>
                </span>
              </div>

              <small>
                Total bed capacity unavailable
              </small>
            </div>

            <div className="cap">
              <div className="row between">
                <b>ICU Beds Available</b>
                <span>{data?.hospitals != null && icuAvailable.total !== null ? display(icuAvailable.total) : "N/A"}</span>
              </div>

              <small>
                {data?.hospitals != null && icuTotal.total !== null
                  ? `Reported total ICU capacity: ${icuTotal.total} (${icuTotal.count} of ${hospitals.length} hospitals)`
                  : "Total ICU capacity unavailable"}
              </small>
              {data?.hospitals != null && icuAvailable.count < hospitals.length && <small>Availability is a partial total: {icuAvailable.count} of {hospitals.length} hospitals reported it.</small>}
            </div>

            <div className="cap">
              <div className="row between">
                <b>Approved Hospitals</b>
                <span>
                  {display(
                    hospitals.filter(
                      (h) => h.status === "approved"
                    ).length, data?.hospitals != null
                  )}
                  {" / "}
                  {display(hospitals.length, data?.hospitals != null)}
                </span>
              </div>

              {data && hospitals.length > 0 && (
                <Bar
                  pct={
                    hospitals.filter(
                      (h) => h.status === "approved"
                    ).length /
                    hospitals.length *
                    100
                  }
                  color="#16A34A"
                />
              )}
            </div>

            <Link
              className="link"
              href="/hospital-capacity"
            >
              View capacity dashboard →
            </Link>
          </div>
        </Card>
      </div>

      <div className="g-row g2">
        <Card
          title="Recent Emergency Incidents"
          icon="records"
          action={
            <Link
              className="btn btn-outline-red btn-sm"
              href="/incidents"
            >
              View All →
            </Link>
          }
        >
          {incidents.length > 0 ? (
            <DataTable
              compact
              head={[
                "Case ID",
                "Incident Type",
                "Location",
                "Status",
                "Assigned Ambulance",
              ]}
              rows={[...incidents]
                .sort(
                  (a, b) =>
                    Date.parse(b.created_at) -
                    Date.parse(a.created_at)
                )
                .slice(0, 4)
                .map((item) => [
                  String(
                    item.data.case_code ?? item.id
                  ),
                  String(
                    item.data.emergency_type ?? "—"
                  ),
                  String(
                    item.data.pickup_location ?? "—"
                  ),
                  <Status
                    key={item.id}
                    v={
                      item.status
                        .charAt(0)
                        .toUpperCase() +
                      item.status.slice(1)
                    }
                  />,
                  String(
                    item.data.vehicle_id ?? "—"
                  ),
                ])}
            />
          ) : (
            <p style={{ padding: 16 }}>
              {loading
                ? "Loading incidents..."
                : data?.incidents == null ? "Incident data could not be loaded." : "No incident records available."}
            </p>
          )}
        </Card>

        <Card
          title="Active Alerts"
          icon="warning"
          action={
            <Link
              className="btn btn-outline-red btn-sm"
              href="/alerts"
            >
              View All →
            </Link>
          }
        >
          {notificationError && <p role="alert">{notificationError}</p>}
          {!notifications && !notificationError && <p>Loading alerts...</p>}
          {notifications && notifications.length === 0 && <p>No alerts available.</p>}
          {notifications && notifications.length > 0 && <ul className="g-alerts">{notifications.slice(0, 5).map((item) => <li key={item.id} className="blue"><Icon name="warning" size={17} /><span><strong>{item.data.title || "Notification"}</strong>{item.data.body ? ` — ${item.data.body}` : ""}</span></li>)}</ul>}
        </Card>
      </div>
    </>
  );
}
