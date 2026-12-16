"use client";
import { getGovCsrfToken, sessionFetch } from "@/lib/session";
import type { HospitalApplication } from "@/lib/gov-hospital";
export type ReviewDecision = "approved" | "rejected" | "query";
export async function reviewHospital(id: string, decision: ReviewDecision): Promise<HospitalApplication> {
  const csrf = getGovCsrfToken();
  if (!csrf) throw new Error("Session unavailable. Please login again.");
  const response = await sessionFetch(`/api/bridge/hospitals/applications/${encodeURIComponent(id)}/review`, {
    method: "POST", headers: {"Content-Type":"application/json", "x-csrf-token": csrf},
    body: JSON.stringify({approval_status:decision})
  });
  if (!response.ok) throw new Error(`Review failed (${response.status}). Refresh before retrying.`);
  const result = await response.json();
  if (result.id !== id || result.status !== decision) throw new Error("Review response not verified. Refresh before retrying.");
  return result;
}
