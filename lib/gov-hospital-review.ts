"use client";
import { getGovCsrfToken, sessionFetch } from "@/lib/session";
import { hospitalAPI, type HospitalApplication } from "@/lib/gov-hospital";
export function pendingReview(record: HospitalApplication) {
  return ["pending","submitted","pending_verification","under_review","query"].includes((record.status || "").trim().toLowerCase());
}
export type ReviewDecision = "approved" | "rejected" | "query";
export async function reviewHospital(id: string, decision: ReviewDecision, reason: string, revision: string): Promise<HospitalApplication> {
  const csrf = getGovCsrfToken();
  if (!csrf) throw new Error("Session unavailable. Please login again.");
  const response = await sessionFetch(`/api/bridge/hospitals/applications/${encodeURIComponent(id)}/review`, {
    method: "POST", headers: {"Content-Type":"application/json", "x-csrf-token": csrf},
    body: JSON.stringify({approval_status:decision, reason:reason.trim(), expected_updated_at:revision})
  });
  if (response.status === 403) throw new Error("A government administrator with access to this district must review the hospital.");
  if (response.status === 404) throw new Error("The hospital application is unavailable for this account.");
  if (response.status === 409) throw new Error("This application changed. Reload it before reviewing.");
  if (response.status === 422) throw new Error("Check the review reason and whether this hospital has a tracking account.");
  if (!response.ok) throw new Error(`Review failed (${response.status}). Refresh before retrying.`);
  const result = await response.json();
  if (result.id !== id || result.status !== decision) throw new Error("Review response not verified. Refresh before retrying.");
  const saved = await hospitalAPI.applicationDetails(id);
  if (saved.id !== id || saved.status !== decision) throw new Error("Could not verify the saved decision. Reload the hospital before retrying.");
  return saved;
}
