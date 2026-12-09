"use client";

import { sessionFetch } from "@/lib/session";
import type { HospitalRecord } from "@/lib/gov-hospital";

export type HospitalCreatePayload = {
  name: string;
  hospital_code?: string;
  hospital_license_no: string;
  facility_type: string;
  district_id: string;
  contact_number: string;
  hospital_email: string;
  pin_code?: string;
  address?: string;
  total_beds?: number;
  available_beds?: number;
  icu_total?: number;
  emergency_department_active?: boolean;
  license_document_url?: string;
};

export async function createHospital(
  payload: HospitalCreatePayload
): Promise<HospitalRecord> {
  const cookie = document.cookie
    .split("; ")
    .find((item) =>
      item.startsWith("aambu-csrf=")
    );

  const csrf = cookie
    ? decodeURIComponent(
        cookie.substring("aambu-csrf=".length)
      )
    : "";

  if (!csrf) {
    throw new Error(
      "Session unavailable. Please login again."
    );
  }

  const response = await sessionFetch(
    "/api/bridge/hospitals",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrf,
      },
      body: JSON.stringify(payload),
    }
  );

  if (response.status === 401) {
    throw new Error(
      "Session expired. Please login again."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "Only Government Admin can register hospitals."
    );
  }

  const result = await response.json();

  if (!response.ok) {
    const message = result.detail ?? result.error;

    throw new Error(
      typeof message === "string"
        ? message
        : `Registration failed (${response.status})`
    );
  }

  if (!result.id) {
    throw new Error(
      "Registration response could not be verified. Check Registered Hospitals before retrying."
    );
  }

  return result as HospitalRecord;
}