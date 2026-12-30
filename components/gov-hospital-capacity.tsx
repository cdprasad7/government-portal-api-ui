"use client";
import {isApprovedHospital} from "@/lib/gov-hospital";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Btn,
  Card,
  Callout,
  DataTable,
  Icon,
  Select,
  Stat,
  Status,
} from "@/components/ui";

import {
  hospitalAPI,
  getAvailableBeds,
  getHospitalName,
  getHospitalType,
  getHospitalCode,
  getHospitalSummary,
  getDepartmentSummary,
  type HospitalRecord,
  type BedRecord,
} from "@/lib/gov-hospital";

import {
  getField,
  formatStatus,
  formatDate,
} from "@/lib/gov-emergency";

function bedCount(hospital: HospitalRecord, key: string): number | null {
  const value = hospital.data[key];
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function GovHospitalCapacity() {
  const [allHospitals, setHospitals] =
    useState<HospitalRecord[]>([]);

  const [beds, setBeds] =
    useState<BedRecord[]>([]);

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

  const [district, setDistrict] = useState("All Districts");
  const [appliedDistrict, setAppliedDistrict] = useState("All Districts");
  const hospitals = allHospitals.filter(isApprovedHospital);
  const districtOptions = ["All Districts", ...Array.from(new Set(hospitals.map(districtName)))];
  const [hospitalType, setHospitalType] =
    useState("All Hospitals");

  const [bedType, setBedType] =
    useState("All Departments");

  const [appliedHospitalType, setAppliedHospitalType] =
    useState("All Hospitals");

  const [appliedBedType, setAppliedBedType] =
    useState("All Departments");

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
      if (running || !mounted) return;

      running = true;

      try {
        const [hospitalRecords, capacity] =
          await Promise.all([
            hospitalAPI.hospitals(controller.signal),
            hospitalAPI.capacity(controller.signal),
          ]);

        if (!mounted) return;

        setHospitals(hospitalRecords);
        const approvedIds = new Set(hospitalRecords.filter(isApprovedHospital).map(h=>h.id));
        setBeds(capacity.items.filter(b=>approvedIds.has(String(b.data.hospital_id ?? ""))));
        setLastUpdated(new Date());
        setError("");
      } catch (err) {
        if (!mounted) return;

        setHospitals([]);
        setBeds([]);
        setLastUpdated(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve hospital capacity."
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

  const hospitalTypes = [
    "All Hospitals",
    ...Array.from(
      new Set(hospitals.map(getHospitalType))
    ),
  ];

  const bedTypes = [
    "All Departments",
    ...Array.from(
      new Set(
        beds.map((bed) =>
          getField(
            bed,
            "department_name",
            "Unknown Department"
          )
        )
      )
    ),
  ];

  const matchingHospitals = allHospitals.filter(
    (hospital) =>
      (appliedDistrict === "All Districts" || districtName(hospital) === appliedDistrict) &&
      (appliedHospitalType === "All Hospitals" ||
      getHospitalType(hospital) === appliedHospitalType)
  );

  const filteredHospitals = matchingHospitals.filter(isApprovedHospital);
  const filteredBeds = beds.filter(
    (bed) =>
      appliedBedType === "All Departments" ||
      getField(
        bed,
        "department_name",
        "Unknown Department"
      ) === appliedBedType
  );

  const summary =
    getHospitalSummary(matchingHospitals);

  function reported(key: string) {
    const values = filteredHospitals.map(h => bedCount(h, key)).filter((v): v is number => v !== null);
    return { count: values.length, total: values.length ? values.reduce((a,b) => a+b, 0) : null };
  }
  const totalBeds = reported("total_beds");
  const icuTotal = reported("icu_total");
  const icuAvailable = reported("icu_available");

  const departments =
    getDepartmentSummary(filteredBeds);

  const maxAvailableBeds = Math.max(
    1,
    ...filteredHospitals.map(
      (hospital) => getAvailableBeds(hospital) ?? 0
    )
  );

  function applyFilters() {
    setAppliedDistrict(district);
    setAppliedHospitalType(hospitalType);
    setAppliedBedType(bedType);
  }

  function resetFilters() {
    setDistrict("All Districts");
    setAppliedDistrict("All Districts");
    setHospitalType("All Hospitals");
    setBedType("All Departments");
    setAppliedHospitalType("All Hospitals");
    setAppliedBedType("All Departments");
  }

  return (
    <>
      <div
        className="row between"
        style={{
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 12,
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
            ? "Loading hospital data..."
            : "● Live API Connected"}
        </span>

        <small style={{ color: "var(--muted)" }}>
          Last updated:{" "}
          {lastUpdated
            ? formatDate(lastUpdated.toISOString())
            : "Not available"}
        </small>

        <Btn
          onClick={() =>
            setRefreshKey((value) => value + 1)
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
          <Select
            label="District"
            options={districtOptions}
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          />

          <Select
            label="Hospital Type"
            options={hospitalTypes}
            value={hospitalType}
            onChange={(event) =>
              setHospitalType(event.target.value)
            }
          />

          <Select
            label="Bed Type / Department"
            options={bedTypes}
            value={bedType}
            onChange={(event) =>
              setBedType(event.target.value)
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 16,
          marginTop: 16,
          marginBottom: 16,
        }}
      >
        <Stat
          icon="beds"
          value={loading || error ? "—" : totalBeds.total ?? "N/A"}
          label={`Reported Total Beds (${totalBeds.count}/${filteredHospitals.length})`}
          tone="teal"
        />

        <Stat
          icon="success"
          value={
            loading || error
              ? "—"
              : summary.availableBeds ?? "N/A"
          }
          label="Reported Available Beds"
          tone="green"
        />

        <Stat
          icon="analytics"
          value={loading || error ? "—" : icuAvailable.total ?? "N/A"}
          label={`Reported ICU Available (${icuAvailable.count}/${filteredHospitals.length})`}
          tone="blue"
        />

        <Stat
          icon="warning"
          value="N/A"
          label="Hospitals Below ICU Threshold"
          tone="red"
        />
      </div>

      <div className="grid g2" style={{ gap: 16 }}>
        <Card
          title="Available Beds by Hospital"
          icon="beds"
        >
          <div className="col" style={{ gap: 12 }}>
            {filteredHospitals.map((hospital) => {
              const available =
                getAvailableBeds(hospital);

              return (
                <div key={hospital.id}>
                  <div className="row between small">
                    <b>{getHospitalName(hospital)}</b>

                    <span>
                      {available === null
                        ? "N/A"
                        : `${available} beds`}
                    </span>
                  </div>

                  {available !== null && (
  <div
    className="bar"
    style={{ width: "100%" }}
    role="img"
    aria-label={`${available} available beds`}
  >
    <i
      style={{
        width: `${
          (available / maxAvailableBeds) * 100
        }%`,
        background: "var(--success)",
      }}
    />
  </div>
)}
                </div>
              );
            })}

            {filteredHospitals.length === 0 && (
              <p>
                {loading
                  ? "Loading hospitals..."
                  : error
                  ? "Hospital data unavailable."
                  : "No matching hospitals found."}
              </p>
            )}

            <small style={{ color: "var(--muted)" }}>
              Bars compare available bed counts,
              not occupancy percentages.
            </small>
          </div>
        </Card>

        <Card
          title="Hospital Capacity Monitoring"
          icon="warning"
        >
          <div className="col" style={{ gap: 10 }}>
            {!loading && !error && (
              <>
                <Callout tone="green" icon="success">
                  <b>
                    {summary.approved} of{" "}
                    {summary.total} hospitals approved
                  </b>
                  <br />
                  Based on matching hospital records.
                </Callout>

                <Callout tone="blue" icon="hospital">
                  <b>
                    {summary.availableBeds ?? "N/A"}{" "}
                    reported available beds
                  </b>
                  <br />
                  {summary.hospitalsReportingBeds}{" "}
                  hospitals reporting bed availability.
                </Callout>
              </>
            )}

            <Callout tone="amber" icon="warning">
              <b>Reported ICU capacity: {icuTotal.total ?? "N/A"}</b>
              <br />
              {icuTotal.count} of {filteredHospitals.length} hospitals report total ICU beds. Partial totals are not network-wide capacity.
            </Callout>

            <Callout tone="blue" icon="beds">
              District occupancy and ICU threshold
              alerts cannot be calculated without
              complete capacity records.
            </Callout>
          </div>
        </Card>
      </div>

      <Card
        title="Hospital Capacity Table"
        icon="hospital"
        className="mt"
      >
        <DataTable
          pageSize={8}
          head={[
            "Hospital Code",
            "Hospital",
            "District",
            "Type",
            "Total Beds",
            "Available Beds",
            "ICU Beds",
            "Status",
            "Action",
          ]}
          rows={filteredHospitals.map((hospital) => [
            getHospitalCode(hospital),
            getHospitalName(hospital),
            districtName(hospital),
            getHospitalType(hospital),
            bedCount(hospital, "total_beds") ?? "N/A",
            getAvailableBeds(hospital) ?? "N/A",
            bedCount(hospital, "icu_total") ?? "N/A",
            <Status
              key="status"
              v={formatStatus(
                hospital.status ?? "Unknown"
              )}
            />,
            <Link
              key="details"
              className="link"
              aria-label="View hospital details"
              title="View hospital details"
              href={`/hospital-details?id=${encodeURIComponent(
                hospital.id
              )}`}
            >
              <Icon name="eye" size={18} />
            </Link>,
          ])}
        />

        <small style={{ color: "var(--muted)" }}>
          Select the eye icon to see the saved hospital record.
        </small>
      </Card>

      <Card
        title="Department-wise Bed Availability"
        icon="beds"
        className="mt"
      >
        <DataTable
          pageSize={8}
          head={[
            "Department",
            "Bed Records",
            "Available",
            "Occupied",
            "Other Status",
          ]}
          rows={departments.map((department) => [
            department.department,
            department.totalRecords,
            department.available,
            department.occupied,
            department.other,
          ])}
        />
      </Card>

      <Card
        title="Individual Bed Records"
        icon="beds"
        className="mt"
      >
        <DataTable
          pageSize={8}
          head={[
            "Bed ID",
            "Department",
            "Bed Number",
            "Status",
            "Last Updated",
          ]}
          rows={filteredBeds.map((bed) => [
            bed.id,
            getField(bed, "department_name"),
            getField(bed, "bed_number"),
            <Status
              key="status"
              v={formatStatus(
                bed.status ?? "Unknown"
              )}
            />,
            formatDate(bed.updated_at),
          ])}
        />

        <div style={{ marginTop: 12 }}>
          <Callout tone="blue" icon="beds">
            Individual bed records are separate from
            hospital-reported available bed totals.
            Department filters apply only to detailed bed records. District and hospital type filters apply only to hospital records.
          </Callout>
        </div>
      </Card>
    </>
  );
}
