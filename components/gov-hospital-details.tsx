"use client";
import {isApprovedHospital} from "@/lib/gov-hospital";

import { pendingReview } from "@/lib/gov-hospital-review";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Btn,
  Card,
  Callout,
  DataTable,
  Status,
} from "@/components/ui";

import {
  hospitalAPI,
  getHospitalName,
  getHospitalCode,
  getHospitalType,
  getAvailableBeds,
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

export function GovHospitalDetails() {
  const searchParams = useSearchParams();
  const hospitalId = searchParams.get("id") ?? "";

  const [hospital, setHospital] =
    useState<HospitalRecord | null>(null);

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

  const [refreshKey, setRefreshKey] =
    useState(0);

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

    setHospital(null);
    setBeds([]);
    setLastUpdated(null);
    setError("");
    setLoading(true);

    if (!hospitalId) {
      setError("No hospital selected.");
      setLoading(false);
      return;
    }

    async function refresh() {
      if (!mounted || running) return;

      running = true;

      try {
        const [details, bedRecords] =
          await Promise.all([
            hospitalAPI.hospitalDetails(
              hospitalId,
              controller.signal
            ),
            hospitalAPI.beds(
              hospitalId,
              controller.signal
            ),
          ]);

        if (!mounted) return;

        if (!isApprovedHospital(details)) throw new Error("This hospital is not approved. Open Hospital Approvals to review it.");
        setHospital(details);
        setBeds(bedRecords);
        setLastUpdated(new Date());
        setError("");
      } catch (err) {
        if (!mounted) return;

        setHospital(null);
        setBeds([]);
        setLastUpdated(null);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve hospital details."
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
  }, [hospitalId, refreshKey]);

  const departments =
    getDepartmentSummary(beds);

  const availableBedRecords = beds.filter(
    (bed) =>
      bed.status?.toLowerCase() === "available"
  ).length;

  const occupiedBedRecords = beds.filter(
    (bed) =>
      bed.status?.toLowerCase() === "occupied"
  ).length;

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
            ? "● Hospital Data Unavailable"
            : loading
            ? "Loading hospital details..."
            : "● Live API Connected"}
        </span>

        <small style={{ color: "var(--muted)" }}>
          Last updated:{" "}
          {lastUpdated
            ? formatDate(lastUpdated.toISOString())
            : "Not available"}
        </small>

        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <Btn
            variant="outline"
            href="/hospitals"
          >
            Back to Hospitals
          </Btn>

          <Btn
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            Refresh
          </Btn>
        </div>
      </div>

      {error && (
        <Callout tone="red" icon="warning">
          {error}
        </Callout>
      )}

      {loading && (
        <Card title="Hospital Details" icon="hospital">
          Loading hospital information...
        </Card>
      )}

      {!loading && !error && hospital && (
        <>
          {pendingReview(hospital) && (
            <Card title="Hospital approval" icon="hospital" className="mb">
              <div className="row between wrap">
                <p>Review the registration details and licence before making a decision.</p>
                <Btn variant="primary" href={"/hospital-registration?id="+encodeURIComponent(hospital.id)}>Review application</Btn>
              </div>
            </Card>
          )}
          <div
            className="grid g2"
            style={{ gap: 16 }}
          >
            <Card
              title="Hospital Information"
              icon="hospital"
            >
              <dl className="kv">
                <dt>Hospital Name</dt>
                <dd>{getHospitalName(hospital)}</dd>

                <dt>Hospital ID</dt>
                <dd>{hospital.id}</dd>

                <dt>Hospital Code</dt>
                <dd>{getHospitalCode(hospital)}</dd>

                <dt>Facility Type</dt>
                <dd>{getHospitalType(hospital)}</dd>

                <dt>District</dt>
                <dd>{districtName(hospital)}</dd>

                <dt>Contact Number</dt>
                <dd>{getField(hospital, "contact_number")}</dd>
                <dt>Email ID</dt><dd>{getField(hospital, "hospital_email")}</dd>
                <dt>Registration Number</dt><dd>{getField(hospital, "hospital_license_no")}</dd>
                <dt>Pincode</dt><dd>{getField(hospital, "pin_code")}</dd>
                <dt>Address</dt><dd>{getField(hospital, "address")}</dd>
                <dt>Emergency Department</dt><dd>{hospital.data.emergency_department_active === true ? "Active" : hospital.data.emergency_department_active === false ? "Inactive" : "Not available"}</dd>

                <dt>Registration Status</dt>
                <dd>
                  <Status
                    v={formatStatus(
                      hospital.status ?? "Unknown"
                    )}
                  />
                </dd>
              </dl>
            </Card>

            <Card
              title="Capacity Overview"
              icon="beds"
            >
              <dl className="kv">
                <dt>Total Bed Capacity</dt>
                <dd>{bedCount(hospital, "total_beds") ?? "N/A"}</dd>

                <dt>Reported Available Beds</dt>
                <dd>
                  {getAvailableBeds(hospital) ?? "N/A"}
                </dd>

                <dt>Total Occupied Beds</dt>
                <dd>N/A</dd>

                <dt>ICU Beds</dt>
                <dd>{bedCount(hospital, "icu_total") ?? "N/A"}</dd>

                <dt>ICU Beds Available</dt>
                <dd>{bedCount(hospital, "icu_available") ?? "N/A"}</dd>

                <dt>Individual Bed Records</dt>
                <dd>{beds.length}</dd>

                <dt>Available Bed Records</dt>
                <dd>{availableBedRecords}</dd>

                <dt>Occupied Bed Records</dt>
                <dd>{occupiedBedRecords}</dd>
              </dl>
            </Card>

            <Card
              title="Key Departments"
              icon="care_team"
            >
              {departments.length > 0 ? (
                <dl className="kv">
                  {departments.map((department) => (
                    <div key={department.department} style={{ display: "contents" }}>
                      <dt>{department.department}</dt>
                      <dd>
                        {department.available} available
                        {" / "}
                        {department.totalRecords} bed records
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>No department bed records returned.</p>
              )}

              <small style={{ color: "var(--muted)" }}>
                Departments are identified from
                individual bed records.
              </small>
            </Card>

            <Card
              title="Verification"
              icon="security"
            >
              <dl className="kv">
                <dt>Registration Status</dt>
                <dd>
                  <Status
                    v={formatStatus(
                      hospital.status ?? "Unknown"
                    )}
                  />
                </dd>

                <dt>Record Created</dt>
                <dd>{formatDate(hospital.created_at)}</dd>

                <dt>Last Updated</dt>
                <dd>{formatDate(hospital.updated_at)}</dd>

                <dt>Record Version</dt>
                <dd>{hospital.version}</dd>

                <dt>Fire Safety Certificate</dt>
                <dd>Not available</dd>

                <dt>Registration Certificate URL</dt>
                <dd style={{ overflowWrap: "anywhere" }}>{getField(hospital, "license_document_url")}</dd>

                <dt>Last Audit</dt>
                <dd>Not available</dd>
              </dl>
            </Card>
          </div>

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
              pageSize={10}
              head={[
                "Bed ID",
                "Department",
                "Bed Number",
                "Status",
                "Last Updated",
              ]}
              rows={beds.map((bed) => [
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
          </Card>

          <div style={{ marginTop: 16 }}>
            <Callout tone="blue" icon="hospital">
              The hospital reports its overall capacity separately from individual bed records.
            </Callout>
          </div>

          <div style={{ marginTop: 16 }}>
            <Link
              className="link"
              href="/hospital-capacity"
            >
              View Hospital Capacity Dashboard →
            </Link>
          </div>
        </>
      )}
    </>
  );
}
