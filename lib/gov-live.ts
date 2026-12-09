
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
  districts: ApiRecord[];
  ambulances: ApiRecord[];
  hospitals: ApiRecord[];
  incidents: ApiRecord[];
  incidentCount: number;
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
        const [
          districts,
          ambulances,
          hospitals,
          dashboard,
        ] = await Promise.all([
          getApi<ApiRecord[]>(
            "districts",
            controller.signal
          ),
          getApi<ApiRecord[]>(
            "ambulances",
            controller.signal
          ),
          getApi<ApiRecord[]>(
            "hospitals",
            controller.signal
          ),
          getApi<DashboardResponse>(
            "government/dashboard",
            controller.signal
          ),
        ]);

        if (!mounted) return;

        setData({
          districts,
          ambulances,
          hospitals,
          incidents: dashboard.items,
          incidentCount: dashboard.count,
        });

        setLastUpdated(new Date());
        setError("");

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
