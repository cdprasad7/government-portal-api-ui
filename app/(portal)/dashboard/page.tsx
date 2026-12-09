
"use client";

import Link from "next/link";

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

export default function Dashboard() {
  const { show } = useGovPopup();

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

  const LIVE: [string, number, string][] = [
    ["On Trip", onTrip, "#16A34A"],
    ["Available", available, "#2563EB"],
    ["At Hospital", atHospital, "#F59E0B"],
    ["Maintenance", maintenance, "#94A3B8"],
  ];

  if (other > 0) {
    LIVE.push(["Other", other, "#64748B"]);
  }

  const display = (value: number) =>
    data ? value.toLocaleString("en-IN") : "—";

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

          {data && " — Showing last retrieved data."}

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
          value={display(todayIncidents)}
          label="Emergency Incidents (Today)"
          tone="red"
        />

        <Stat
          icon="ambulance"
          value={
            <>
              {display(activeAmbulances)}
              <small className="of">
                {" / "}
                {display(ambulances.length)}
              </small>
            </>
          }
          label="Active Ambulances"
          tone="teal"
        />

        <Stat
          icon="hospital"
          value={display(hospitals.length)}
          label="Registered Hospitals"
          tone="blue"
        />

        <Stat
          icon="beds"
          value={
            bedsKnown
              ? display(availableBeds)
              : "N/A"
          }
          label="Total Beds Available"
          tone="green"
        />

        <Stat
          icon="vitals"
          value="N/A"
          label="ICU Beds Available"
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
  <GovDashboardMap />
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
            {data && ambulances.length > 0 ? (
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

                  <b>{display(v)}</b>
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
                    {bedsKnown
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
                <b>ICU Beds</b>
                <span>N/A</span>
              </div>

              <small>
                ICU capacity unavailable
              </small>
            </div>

            <div className="cap">
              <div className="row between">
                <b>Approved Hospitals</b>
                <span>
                  {display(
                    hospitals.filter(
                      (h) => h.status === "approved"
                    ).length
                  )}
                  {" / "}
                  {display(hospitals.length)}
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
                : "No incident records available."}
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
          <ul className="g-alerts">
            <li className="blue">
              <Icon name="warning" size={17} />
              <span>
                Live alerts API not yet connected.
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}
