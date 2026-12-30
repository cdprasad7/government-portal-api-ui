"use client";

import { sessionFetch } from "@/lib/session";

import {
  type EmergencyRecord,
  type EmergencyCollection,
} from "@/lib/gov-emergency";

export type HospitalRecord = EmergencyRecord;
export type BedRecord = EmergencyRecord;
export type HospitalApplication = EmergencyRecord;

async function getAPI<T>(
  path: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await sessionFetch(
    `/api/bridge/${path}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      signal,
    }
  );

  if (response.status === 401) {
    throw new Error(
      "Session expired. Please login again."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "Permission denied."
    );
  }

  if (response.status === 404) {
    throw new Error(
      "Hospital record not found."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Hospital API request failed: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

function hospitalPath(id: string) {
  return `hospitals/${encodeURIComponent(id)}`;
}

export const hospitalAPI = {
  hospitals(signal?: AbortSignal) {
    return getAPI<HospitalRecord[]>(
      "hospitals",
      signal
    );
  },

  hospitalDetails(
    id: string,
    signal?: AbortSignal
  ) {
    return getAPI<HospitalRecord>(
      hospitalPath(id),
      signal
    );
  },

  capacity(signal?: AbortSignal) {
    return getAPI<EmergencyCollection>(
      "government/hospital-capacity",
      signal
    );
  },

  beds(
    id: string,
    signal?: AbortSignal
  ) {
    return getAPI<BedRecord[]>(
      `${hospitalPath(id)}/beds`,
      signal
    );
  },

  applications(signal?: AbortSignal) {
    return getAPI<HospitalApplication[]>(
      "hospitals/applications",
      signal
    );
  },

  applicationDetails(
    id: string,
    signal?: AbortSignal
  ) {
    return getAPI<HospitalApplication>(
      `hospitals/applications/${encodeURIComponent(id)}`,
      signal
    );
  },

  districts(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "districts",
      signal
    );
  },
};

export function getAvailableBeds(
  hospital: HospitalRecord
): number | null {
  const value = hospital.data.available_beds;

  if (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0
  ) {
    return value;
  }

  return null;
}

export function getHospitalName(
  hospital: HospitalRecord
): string {
  const name = hospital.data.name;

  return typeof name === "string" &&
    name.trim()
    ? name
    : hospital.id;
}

export function getHospitalType(
  hospital: HospitalRecord
): string {
  const type = hospital.data.facility_type;

  return typeof type === "string" &&
    type.trim()
    ? type
    : "Not available";
}

export function getHospitalCode(
  hospital: HospitalRecord
): string {
  const code = hospital.data.hospital_code;

  return typeof code === "string" &&
    code.trim()
    ? code
    : hospital.id;
}

export function isApprovedHospital(record: HospitalRecord) {
  const status = record.status?.trim().toLowerCase();
  const approval = String(record.data.approval_status ?? "").trim().toLowerCase();
  return (status || approval) === "approved" && (!approval || approval === "approved");
}

export function getHospitalSummary(
  hospitals: HospitalRecord[]
) {
  const approvedRecords = hospitals.filter(isApprovedHospital);
  const approved = approvedRecords.length;

  const pending = hospitals.filter(
    (hospital) =>
      [
        "pending",
        "pending_verification",
        "under_review",
        "under_verification",
      ].includes(
        hospital.status?.toLowerCase() ?? ""
      )
  ).length;

  const inactive = hospitals.filter(
    (hospital) =>
      hospital.status?.toLowerCase() === "inactive"
  ).length;

  const bedValues = approvedRecords
    .map(getAvailableBeds)
    .filter(
      (value): value is number =>
        value !== null
    );

  const availableBeds =
    bedValues.length > 0
      ? bedValues.reduce(
          (total, value) => total + value,
          0
        )
      : null;

  return {
    total: hospitals.length,
    approved,
    pending,
    inactive,
    availableBeds,
    hospitalsReportingBeds: bedValues.length,
    missingBedData:
      approved - bedValues.length,
  };
}

export function getDepartmentSummary(
  beds: BedRecord[]
) {
  const departments = new Map<
    string,
    {
      department: string;
      totalRecords: number;
      available: number;
      occupied: number;
      other: number;
    }
  >();

  for (const bed of beds) {
    const name =
      typeof bed.data.department_name === "string" &&
      bed.data.department_name.trim()
        ? bed.data.department_name
        : "Unknown Department";

    const current = departments.get(name) ?? {
      department: name,
      totalRecords: 0,
      available: 0,
      occupied: 0,
      other: 0,
    };

    current.totalRecords += 1;

    const status =
      bed.status?.toLowerCase() ?? "";

    if (status === "available") {
      current.available += 1;
    } else if (status === "occupied") {
      current.occupied += 1;
    } else {
      current.other += 1;
    }

    departments.set(name, current);
  }

  return Array.from(departments.values());
}