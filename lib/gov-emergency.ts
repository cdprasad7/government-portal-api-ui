"use client";

import { sessionFetch } from "@/lib/session";

export type EmergencyRecord = {
  id: string;
  status: string | null;
  data: Record<string, unknown>;
  version: number;
  created_at: string;
  updated_at: string;
};

export type EmergencyCollection = {
  count: number;
  items: EmergencyRecord[];
};

export type GPSLocation = {
  latitude: number;
  longitude: number;
  recordedAt: string;
};

async function getAPI<T>(
  path: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await sessionFetch(
    `/api/bridge/${path}`,
    {
      method: "GET",
      signal,
    }
  );

  if (response.status === 401) {
    throw new Error("Session expired. Please login again.");
  }

  if (response.status === 403) {
    throw new Error("Permission denied.");
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    const detail = typeof result.detail === "string" ? result.detail : typeof result.error === "string" ? result.error : "";
    throw new Error(detail || `API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function tripPath(id: string) {
  return `trips/${encodeURIComponent(id)}`;
}

export const emergencyAPI = {
  incidents(signal?: AbortSignal) {
    return getAPI<EmergencyCollection>(
      "government/incidents",
      signal
    );
  },

  trips(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "trips",
      signal
    );
  },

  tripDetails(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord>(
      tripPath(id),
      signal
    );
  },

  stages(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      `${tripPath(id)}/stages`,
      signal
    );
  },

  escalations(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      `${tripPath(id)}/escalations`,
      signal
    );
  },

  reassignments(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      `${tripPath(id)}/reassignments`,
      signal
    );
  },

  telemetry(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord | null>(
      `${tripPath(id)}/telemetry/latest`,
      signal
    );
  },

  fleet(signal?: AbortSignal) {
    return getAPI<EmergencyCollection>(
      "government/fleet-map",
      signal
    );
  },

  hospitals(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "hospitals",
      signal
    );
  },

  notifications(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "notifications",
      signal
    );
  },
};

export function getField(
  record: EmergencyRecord | null | undefined,
  key: string,
  fallback = "Not available"
): string {
  const value = record?.data?.[key];

  if (
    typeof value === "string" &&
    value.trim() !== ""
  ) {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  return fallback;
}

export function formatStatus(
  status: string | null | undefined
): string {
  if (!status) return "Not available";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

export function formatDate(
  value: string | undefined | null
): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function getGPS(
  record: EmergencyRecord | null | undefined
): GPSLocation | null {
  if (!record) return null;

  const latitude = Number(getField(record, "latitude", "NaN"));
  const longitude = Number(getField(record, "longitude", "NaN"));

  if (
    (latitude === 0 && longitude === 0) ||
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
    recordedAt: getField(record,'recorded_at',record.created_at),
  };
}
