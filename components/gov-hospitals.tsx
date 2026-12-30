"use client";
import {isApprovedHospital} from "@/lib/gov-hospital";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Btn,
  Card,
  Callout,
  DataTable,
  Field,
  Select,
  Stat,
  Status,
  Icon,
} from "@/components/ui";

import {
  hospitalAPI,
  getAvailableBeds,
  getHospitalName,
  getHospitalType,
  getHospitalCode,
  getHospitalSummary,
  type HospitalRecord,
} from "@/lib/gov-hospital";

import {
  formatStatus,
  formatDate,
} from "@/lib/gov-emergency";

function bedCount(hospital: HospitalRecord, key: string): number | null {
  const value = hospital.data[key];
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function GovHospitals() {
  const [allHospitals, setHospitals] =
    useState<HospitalRecord[]>([]);

  const [districtNames, setDistrictNames] = useState<Record<string, string>>({});
  function districtName(hospital: HospitalRecord) {
    const id = hospital.data.district_id;
    return typeof id === "string" && id ? districtNames[id] ?? id : "Not available";
  }

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("All Districts");
  const [appliedDistrict, setAppliedDistrict] = useState("All Districts");
  const hospitals = allHospitals.filter(isApprovedHospital);
  const districtOptions = ["All Districts", ...Array.from(new Set(hospitals.map(districtName)))];
  const [hospitalType, setHospitalType] =
    useState("All Types");

  const [status, setStatus] =
    useState("All Status");

  const [appliedSearch, setAppliedSearch] =
    useState("");

  const [appliedType, setAppliedType] =
    useState("All Types");

  const [appliedStatus, setAppliedStatus] =
    useState("All Status");

  useEffect(() => {
    const controller = new AbortController();
    hospitalAPI.districts(controller.signal).then((records) => {
      if (!controller.signal.aborted) setDistrictNames(Object.fromEntries(records.map((d) => [d.id, typeof d.data.name === "string" ? d.data.name : d.id])));
    }).catch(() => { /* Fall back to saved district IDs. */ });
    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    let mounted = true;
    let running = false;

    const controller = new AbortController();

    async function refresh() {
      if (!mounted || running) return;

      running = true;

      try {
        const records =
          await hospitalAPI.hospitals(
            controller.signal
          );

        if (!mounted) return;

        setHospitals(records);
        setLastUpdated(new Date());
        setError("");
      } catch (err) {
        if (!mounted) return;

        setHospitals([]);
        setLastUpdated(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve hospitals."
        );
      } finally {
        running = false;

        if (mounted) {
          setLoading(false);
        }
      }
    }

    void refresh();

    const timer = window.setInterval(
      refresh,
      15000
    );

    return () => {
      mounted = false;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [refreshKey]);

  const summary =
    getHospitalSummary(allHospitals);

  const hospitalTypes = [
    "All Types",
    ...Array.from(
      new Set(
        hospitals.map(getHospitalType)
      )
    ),
  ];

  const statusOptions = [
    "All Status",
    ...Array.from(
      new Set(
        hospitals.map((hospital) =>
          formatStatus(
            hospital.status ?? "Unknown"
          )
        )
      )
    ),
  ];

  const filteredHospitals = hospitals.filter(
    (hospital) => {
      const query =
        appliedSearch.trim().toLowerCase();

      const searchText = [
        hospital.id,
        getHospitalCode(hospital),
        getHospitalName(hospital),
        getHospitalType(hospital),
        hospital.status ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchText.includes(query);

      const matchesType =
        appliedType === "All Types" ||
        getHospitalType(hospital) ===
          appliedType;

      const matchesStatus =
        appliedStatus === "All Status" ||
        formatStatus(
          hospital.status ?? "Unknown"
        ) === appliedStatus;

      return (
        (appliedDistrict === "All Districts" || districtName(hospital) === appliedDistrict) &&
        matchesSearch &&
        matchesType &&
        matchesStatus
      );
    }
  );

  function applyFilters() {
    setAppliedDistrict(district);
    setAppliedSearch(search);
    setAppliedType(hospitalType);
    setAppliedStatus(status);
  }

  function resetFilters() {
    setDistrict("All Districts");
    setAppliedDistrict("All Districts");
    setSearch("");
    setHospitalType("All Types");
    setStatus("All Status");

    setAppliedSearch("");
    setAppliedType("All Types");
    setAppliedStatus("All Status");
  }

  const unavailable = loading || !!error;

  return (
    <>
      <div
        className="row between"
        style={{
          marginBottom: 16,
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            color: error
              ? "var(--emergency)"
              : loading
              ? "var(--muted)"
              : "var(--success)",
          }}
        >
          {error
            ? "● API Connection Error"
            : loading
            ? "Loading hospital records..."
            : "● Live API Connected"}
        </span>

        <small
          style={{ color: "var(--muted)" }}
        >
          Last updated:{" "}
          {lastUpdated
            ? formatDate(
                lastUpdated.toISOString()
              )
            : "Not available"}
        </small>

        <Btn
          onClick={() =>
            setRefreshKey(
              (value) => value + 1
            )
          }
        >
          Refresh
        </Btn>
      </div>

      {error && (
        <Callout tone="red" icon="warning">
          {error}
        </Callout>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <Stat
          icon="hospital"
          value={
            unavailable ? "—" : summary.total
          }
          label="Total Registered"
          tone="teal"
        />

        <Stat
          icon="success"
          value={
            unavailable ? "—" : summary.approved
          }
          label="Approved Hospitals"
          tone="green"
        />

        <Stat
          icon="warning"
          value={
            unavailable ? "—" : summary.pending
          }
          label="Under Verification"
          tone="amber"
        />

        <Stat
          icon="cancel"
          value={
            unavailable ? "—" : summary.inactive
          }
          label="Inactive"
          tone="red"
        />
      </div>

      <Card>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 16,
            alignItems: "end",
          }}
        >
          <Field label="Search Hospital">
            <input
              type="text"
              placeholder="Name or Hospital ID"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyFilters();
                }
              }}
              style={{
                width: "100%",
                height: 42,
                border: "1px solid #D5DEE2",
                borderRadius: 8,
                padding: "0 12px",
                background: "#FFFFFF",
                color: "inherit",
                font: "inherit",
              }}
            />
          </Field>

          <Select
            label="District"
            options={districtOptions}
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          />

          <Select
            label="Facility Type"
            options={hospitalTypes}
            value={hospitalType}
            onChange={(event) =>
              setHospitalType(event.target.value)
            }
          />

          <Select
            label="Status"
            options={statusOptions}
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
          />

          <div
            style={{
              display: "flex",
              gap: 8,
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

      <Card
        title="Registered Hospitals"
        icon="hospital"
        className="mt"
      >
        <DataTable
          pageSize={10}
          head={[
            "Hospital ID",
            "Hospital Name",
            "District",
            "Facility Type",
            "Available Beds",
            "ICU Beds",
            "Status",
            "Actions",
          ]}
          rows={filteredHospitals.map(
            (hospital) => [
              getHospitalCode(hospital),

              getHospitalName(hospital),

              districtName(hospital),

              getHospitalType(hospital),

              getAvailableBeds(hospital) ??
                "N/A",

              bedCount(hospital, "icu_total") ?? "N/A",

              <Status
                key="status"
                v={formatStatus(
                  hospital.status ?? "Unknown"
                )}
              />,

              <Link
                key="view"
                className="link"
                href={`/hospital-details?id=${encodeURIComponent(
                  hospital.id
                )}`}
                title="View hospital details"
                aria-label={`View ${getHospitalName(
                  hospital
                )}`}
              >
                <Icon name="eye" size={18} />
              </Link>,
            ]
          )}
        />

        <div style={{ marginTop: 12 }}>
          <small
            style={{ color: "var(--muted)" }}
          >
            {loading
              ? "Loading hospital records..."
              : error
              ? "Hospital records unavailable."
              : `Showing ${filteredHospitals.length} of ${hospitals.length} approved hospitals. Total records: ${allHospitals.length}.`}
          </small>
        </div>
      </Card>

      <div style={{ marginTop: 16 }}>
        <Callout tone="blue" icon="hospital">
          Hospital records are retrieved from
          the backend. District and ICU capacity are shown when reported. Ownership classification is not available.
          Facility type represents the actual
          API classification.
        </Callout>
      </div>
    </>
  );
}
