
"use client";

import { useEffect, useState } from "react";
import { sessionFetch } from "@/lib/session";

export type ApiRecord = {
  id: string;
  status: string;
  data: Record<string, unknown>;
  version: number;
  created_at: string;
  updated_at: string;
};

type DashboardResponse = {
  count: number;
  items: ApiRecord[];
};

export type GovernmentLiveData = {
  ambulances: ApiRecord[] | null;
  hospitals: ApiRecord[] | null;
  incidents: ApiRecord[] | null;
  incidentCount: number | null;
};

async function getApi<T>(
  path: string,
  signal: AbortSignal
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
      "You do not have permission to access this data."
    );
  }

  if (!response.ok) {
    throw new Error(
      `API error: ${path} (${response.status})`
    );
  }

  return response.json();
}

export function useGovernmentLive() {
  const [data, setData] =
    useState<GovernmentLiveData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  useEffect(() => {
    let mounted = true;
    let running = false;

    const controller = new AbortController();

    async function refresh() {
      if (running || !mounted) return;

      running = true;

      try {
        const update = (field: "ambulances" | "hospitals", value: ApiRecord[]) => {
          if (!mounted) return;
          setData(previous => ({ ambulances: previous?.ambulances ?? null, hospitals: previous?.hospitals ?? null, incidents: previous?.incidents ?? null, incidentCount: previous?.incidentCount ?? null, [field]: value }));
          setLastUpdated(new Date());
          setLoading(false);
        };
        const [ambulances, hospitals, dashboard] = await Promise.allSettled([
          getApi<ApiRecord[]>(
            "ambulances",
            controller.signal
          ).then(value => { update("ambulances", value); return value; }),
          getApi<ApiRecord[]>(
            "hospitals",
            controller.signal
          ).then(value => { update("hospitals", value); return value; }),
          getApi<DashboardResponse>(
            "government/dashboard",
            controller.signal
          ).then(value => {
            if (mounted) {
              setData(previous => ({ ambulances: previous?.ambulances ?? null, hospitals: previous?.hospitals ?? null, incidents: value.items, incidentCount: value.count }));
              setLastUpdated(new Date());
              setLoading(false);
            }
            return value;
          }),
        ]);

        if (!mounted) return;

        const failures = [ambulances, hospitals, dashboard].filter((result) => result.status === "rejected");
        const authError = failures.find((result) => result.status === "rejected" && result.reason instanceof Error && (result.reason.message.includes("Session expired") || result.reason.message.includes("permission")));
        if (authError?.status === "rejected") throw authError.reason;
        if (failures.length === 3) {
          setData(null);
          setLastUpdated(null);
        } else {
          setData({
            ambulances: ambulances.status === "fulfilled" ? ambulances.value : null,
            hospitals: hospitals.status === "fulfilled" ? hospitals.value : null,
            incidents: dashboard.status === "fulfilled" ? dashboard.value.items : null,
            incidentCount: dashboard.status === "fulfilled" ? dashboard.value.count : null,
          });
          setLastUpdated(new Date());
        }
        setError(failures.length ? `Unable to load: ${[ambulances.status === "rejected" && "ambulances", hospitals.status === "rejected" && "hospitals", dashboard.status === "rejected" && "incidents"].filter(Boolean).join(", ")}. The backend may be slow; the page will retry.` : "");

      } catch (err) {
        if (!mounted) return;
if (
  err instanceof Error &&
  (
    err.message.includes("Session expired") ||
    err.message.includes("permission")
  )
) {
  setData(null);
  setLastUpdated(null);
}

        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve dashboard data."
        );

      } finally {
        running = false;

        if (mounted) {
          setLoading(false);
        }
      }
    }

    void refresh();

    const interval = window.setInterval(
      refresh,
      15000
    );

    return () => {
      mounted = false;
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return {
    data,
    loading,
    error,
    lastUpdated,
  };
}
