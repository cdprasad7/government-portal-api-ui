"use client";

import { sessionFetch } from "@/lib/session";

import {
  emergencyAPI,
  getField,
  getGPS,
  type EmergencyRecord,
} from "@/lib/gov-emergency";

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
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const fleetAPI = {
  ambulances(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "ambulances",
      signal
    );
  },

  ambulanceDetails(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord>(
      `ambulances/${encodeURIComponent(id)}`,
      signal
    );
  },

  healthChecks(id: string, signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      `ambulances/${encodeURIComponent(id)}/health-checks`,
      signal
    );
  },

  districts(signal?: AbortSignal) {
    return getAPI<EmergencyRecord[]>(
      "districts",
      signal
    );
  },

  trips(signal?: AbortSignal) {
    return emergencyAPI.trips(signal);
  },

  telemetry(id: string, signal?: AbortSignal) {
    return emergencyAPI.telemetry(id, signal);
  },
};

export function getFleetStats(
  ambulances: EmergencyRecord[]
) {
  const count = (statuses: string[]) =>
    ambulances.filter((item) =>
      statuses.includes(
        (item.status ?? "").toLowerCase()
      )
    ).length;

  return {
    total: ambulances.length,

    available: count(["available"]),

    onTrip: count([
      "on_trip",
      "in_transit",
      "dispatched",
    ]),

    atHospital: count(["at_hospital"]),

    maintenance: count([
      "maintenance",
      "under_maintenance",
    ]),
  };
}

export type FleetGPS = {
  vehicleId: string;
  tripId: string;
  tripStatus: string | null;
  latitude: number;
  longitude: number;
  recordedAt: string;
};

export async function getFleetGPS(
  trips: EmergencyRecord[],
  signal?: AbortSignal
) {
  const locations = new Map<string, FleetGPS>();
  let failedRequests = 0;

  for (let i = 0; i < trips.length; i += 5) {
    if (signal?.aborted) {
      throw new Error("Request cancelled.");
    }

    const batch = trips.slice(i, i + 5);

    const results = await Promise.allSettled(
      batch.map(async (trip) => {
        const vehicleId = getField(
          trip,
          "vehicle_id",
          ""
        );

        if (!vehicleId) return null;

        const telemetry = await fleetAPI.telemetry(
          trip.id,
          signal
        );

        if (!telemetry) return null;

        const gps = getGPS(telemetry);

        if (!gps) return null;

        return {
          vehicleId,
          tripId: trip.id,
          tripStatus: trip.status,
          latitude: gps.latitude,
          longitude: gps.longitude,
          recordedAt: gps.recordedAt,
        };
      })
    );

    for (const result of results) {
      if (result.status === "rejected") {
        failedRequests++;
        continue;
      }

      const location = result.value;

      if (!location) continue;

      const timestamp = Date.parse(location.recordedAt);

      if (!Number.isFinite(timestamp)) continue;

      const previous = locations.get(location.vehicleId);

      if (
        !previous ||
        timestamp > Date.parse(previous.recordedAt)
      ) {
        locations.set(location.vehicleId, location);
      }
    }
  }

  return {
    locations: Array.from(locations.values()),
    failedRequests,
  };
}