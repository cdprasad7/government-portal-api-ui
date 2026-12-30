"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  Card,
  Btn,
  Callout,
} from "@/components/ui";

import { hospitalAPI } from "@/lib/gov-hospital";
import { isGovAdminRole, isGovRole, sessionFetch } from "@/lib/session";

import {
  createHospital,
  type HospitalCreatePayload,
} from "@/lib/gov-hospital-create";

type District = {
  id: string;
  name: string;
};

export function GovHospitalAdd() {
  const router = useRouter();

  const [districts, setDistricts] =
    useState<District[]>([]);

  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [invite,setInvite] = useState({username:"",status:""});
  const [createdId, setCreatedId] = useState("");

  const submitting = useRef(false);

  const isAdmin = isGovAdminRole(role);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const [profileResponse, districtRecords] =
          await Promise.all([
            sessionFetch("/api/bridge/me", {
              signal: controller.signal,
            }),
            hospitalAPI.districts(
              controller.signal
            ),
          ]);

        if (!profileResponse.ok) {
          throw new Error(
            "Unable to verify account permissions."
          );
        }

        const profile =
          await profileResponse.json();

        if (controller.signal.aborted) return;

        setRole(profile.role);

        setDistricts(
          districtRecords
            .filter(
              (district) =>
                district.status === "active" &&
                (String(profile.role).toLowerCase() === "super_admin" || district.id === String(profile.district_id ?? ""))
            )
            .map((district) => ({
              id: district.id,
              name: String(
                district.data.name ??
                  district.id
              ),
            }))
            .sort((a, b) =>
              a.name.localeCompare(b.name)
            )
        );
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load registration form."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !isAdmin ||
      loading ||
      submitting.current ||
      createdId
    ) {
      return;
    }

    setError("");

    const form = new FormData(
      event.currentTarget
    );

    const value = (key: string) =>
      String(form.get(key) ?? "").trim();

    const numberValue = (key: string) =>
      value(key) === ""
        ? undefined
        : Number(value(key));

    const ambulances = numberValue("ambulance_availability");
    const ventilators = numberValue("ventilators_available");
    const availableIcu = numberValue("icu_available");
    const totalBeds = numberValue("total_beds");
    const availableBeds =
      numberValue("available_beds");
    const icuBeds = numberValue("icu_total");

    if (
      !value("name") ||
      !value("hospital_license_no") ||
      !value("facility_type") ||
      !value("contact_number") ||
      !value("hospital_email")
    ) {
      setError("Complete all required fields.");
      return;
    }

    if (
      !districts.some(
        (district) =>
          district.id === value("district_id")
      )
    ) {
      setError("Select a valid district.");
      return;
    }

    for (const count of [
      totalBeds,
      availableBeds,
      icuBeds, ambulances, ventilators, availableIcu,
    ]) {
      if (
        count !== undefined &&
        (!Number.isSafeInteger(count) ||
          count < 0 || count > 2147483647)
      ) {
        setError(
          "Enter whole numbers from 0 to 2,147,483,647 for all capacity fields."
        );
        return;
      }
    }

    if (
      totalBeds !== undefined &&
      icuBeds !== undefined &&
      icuBeds > totalBeds
    ) {
      setError(
        "ICU beds cannot exceed total bed capacity."
      );
      return;
    }

    if (
      totalBeds !== undefined &&
      availableBeds !== undefined &&
      availableBeds > totalBeds
    ) {
      setError(
        "Available beds cannot exceed total bed capacity."
      );
      return;
    }

    if (availableIcu !== undefined && (availableIcu > (icuBeds ?? 0) || availableIcu > (availableBeds ?? 0))) {
      setError("Available ICU beds cannot exceed total ICU beds or available beds. Enter both counts.");
      return;
    }
    const pin = value("pin_code");

    if (pin && !/^\d{6}$/.test(pin)) {
      setError("Enter a valid six-digit pincode.");
      return;
    }

    const contactNumber = value("contact_number").replace(/[ ()-]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(contactNumber)) {
      setError("Enter a valid contact number.");
      return;
    }

    if (value("hospital_email").toLowerCase() !== value("confirm_email").toLowerCase()) {
      setError("Administrator email addresses must match.");
      return;
    }
    const documentUrl =
      value("license_document_url");

    if (documentUrl) {
      try {
        const url = new URL(documentUrl);

        if (url.protocol !== "https:") {
          throw new Error("Invalid protocol");
        }
      } catch {
        setError(
          "Enter a valid HTTPS certificate URL."
        );
        return;
      }
    }

    const payload: HospitalCreatePayload = {
      name: value("name"),
      hospital_code:
        value("hospital_code") || undefined,
      hospital_license_no:
        value("hospital_license_no"),
      facility_type: value("facility_type"),
      district_id: value("district_id"),
      contact_number: contactNumber,
      hospital_email: value("hospital_email"),
      pin_code: pin || undefined,
      address: value("address") || undefined,
      city: value("city") || undefined,
      state: value("state") || undefined,
      ambulance_availability: ambulances,
      ventilators_available: ventilators,
      icu_available: availableIcu,
      total_beds: totalBeds,
      available_beds: availableBeds,
      icu_total: icuBeds,
      emergency_department_active:
        value("emergency_department_active") === ""
          ? undefined
          : value(
              "emergency_department_active"
            ) === "true",
      license_document_url:
        documentUrl || undefined,
    };

    submitting.current = true;
    setSaving(true);

    try {
      const hospital =
        await createHospital(payload);

      setInvite({username:payload.hospital_email.toLowerCase(),status:hospital.invitation??""});
      setCreatedId(hospital.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to register hospital."
      );
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  const disabled =
    loading ||
    saving ||
    !isAdmin ||
    Boolean(createdId);

  function field(
    label: string,
    name: string,
    placeholder: string,
    required = false,
    type = "text"
  ) {
    return (
      <div className="field">
        <label htmlFor={name}>
          {label}
          {required && (
            <span className="req"> *</span>
          )}
        </label>

        <input
          id={name}
          name={name}
          className="input"
          style={{ paddingLeft: 14 }}
          placeholder={placeholder}
          required={required}
          type={type}
          disabled={disabled}
          min={type === "number" ? 0 : undefined}
          step={type === "number" ? 1 : undefined}
        />
      </div>
    );
  }

  return (
    <>
      <div className="row between small">
        <b>
          {loading
            ? "Checking API connection..."
            : role
              ? "Live API Connected"
              : "API connection unavailable"}
        </b>

        <span>
          {isAdmin
            ? "Government Admin"
            : isGovRole(role)
              ? "Government Officer"
              : ""}
        </span>
      </div>

      {!loading && role && !isAdmin && (
        <Callout tone="amber" icon="warning">
          Hospital registration is restricted
          to Government Admin accounts.
        </Callout>
      )}

      {error && (
        <Callout tone="red" icon="warning">
          {error}
        </Callout>
      )}

      {createdId && (
        <Card
          title="Hospital Registration Successful"
          icon="success"
          className="mt0"
        >
          <Callout tone="green" icon="success">
            Hospital record successfully created.
            Reference ID: {createdId}
          </Callout>
          {invite.status==="sent" ? <Callout tone="green" icon="success">
            Administrator username: <b>{invite.username}</b>. The mail server accepted the invitation.
            The setup link expires in 20 minutes. Approve the hospital before sign-in.
          </Callout> : <Callout tone="amber" icon="warning">
            {invite.status ? <>Administrator username: <b>{invite.username}</b>. {invite.status==="not_configured"?"Email delivery is not configured.":"Invitation delivery could not be confirmed."} Once email is available, use Forgot password on the hospital login page to request a new link.</> :
              "Administrator creation could not be verified. Check the linked administrator and backend version."}
            {" "}Do not register the hospital again.
          </Callout>}

          <div className="g-formbar">
            <Btn
              variant="outline"
              onClick={() =>
                router.push("/hospitals")
              }
            >
              Registered Hospitals
            </Btn>

            <Btn
              variant="danger"
              onClick={() =>
                router.push(
                  `/hospital-registration?id=${encodeURIComponent(
                    createdId
                  )}`
                )
              }
            >
              Review Hospital Application
            </Btn>
          </div>
        </Card>
      )}

      <form onSubmit={handleSubmit}>
        <Card
          title="Basic Information"
          icon="hospital"
          className="mt0"
        >
          <div
            className="grid g2"
            style={{ gap: 14 }}
          >
            {field(
              "Hospital Name",
              "name",
              "Enter hospital name",
              true
            )}

            <div className="field">
              <label htmlFor="facility_type">
                Hospital / Facility Type
                <span className="req"> *</span>
              </label>

              <select
                id="facility_type"
                name="facility_type"
                className="select"
                required
                disabled={disabled}
                defaultValue=""
              >
                <option value="">
                  Select facility type
                </option>
                <option>Government</option>
                <option>Private</option>
                <option>Clinic / Nursing Home</option>
                <option>General</option>
                <option>Multi-Speciality</option>
                <option>Super-Speciality</option>
                <option>District Hospital</option>
                <option>Trauma Centre</option>
              </select>
            </div>

            {field(
              "Registration Number",
              "hospital_license_no",
              "Enter registration number",
              true
            )}

            {field(
              "Hospital Code",
              "hospital_code",
              "Enter hospital code"
            )}
          </div>
        </Card>

        <Card
          title="Location & Contact"
          icon="gps"
          className="mt0"
        >
          <div
            className="grid g2"
            style={{ gap: 14 }}
          >
            <div className="field">
              <label htmlFor="district_id">
                District
                <span className="req"> *</span>
              </label>

              <select
                id="district_id"
                name="district_id"
                className="select"
                required
                disabled={disabled}
                defaultValue=""
              >
                <option value="">
                  Select district
                </option>

                {districts.map((district) => (
                  <option
                    key={district.id}
                    value={district.id}
                  >
                    {district.name}
                  </option>
                ))}
              </select>
            </div>

            {field("City", "city", "Enter city")}
            {field("State", "state", "Enter state")}
            {field(
              "Pincode",
              "pin_code",
              "Enter pincode"
            )}

            <div
              className="field"
              style={{ gridColumn: "1 / -1" }}
            >
              <label htmlFor="address">
                Address
              </label>

              <textarea
                id="address"
                name="address"
                className="textarea"
                placeholder="Enter complete address"
                disabled={disabled}
              />
            </div>

            {field(
              "Contact Number",
              "contact_number",
              "Enter contact number",
              true,
              "tel"
            )}

            {field(
              "Hospital administrator email",
              "hospital_email",
              "Administrator login email",
              true,
              "email"
            )}
            {field("Confirm administrator email","confirm_email","Repeat the login email",true,"email")}
            <p className="small">This email becomes the administrator username and receives a private password setup link. Use the administrator's mobile number for login verification. Sign-in requires hospital approval.</p>
          </div>
        </Card>

        <Card
          title="Capacity & Services"
          icon="beds"
          className="mt0"
        >
          <div
            className="grid g2"
            style={{ gap: 14 }}
          >
            {field(
              "Total Bed Capacity",
              "total_beds",
              "Enter total beds",
              false,
              "number"
            )}

            {field(
              "ICU Beds",
              "icu_total",
              "Enter ICU beds",
              false,
              "number"
            )}

            <div className="field">
              <label htmlFor="emergency_department_active">
                Emergency Department Active
              </label>

              <select
                id="emergency_department_active"
                name="emergency_department_active"
                className="select"
                defaultValue=""
                disabled={disabled}
              >
                <option value="">
                  Select status
                </option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            {field("Available ambulances", "ambulance_availability", "Enter ambulance count", false, "number")}
            {field("Available ventilators", "ventilators_available", "Enter ventilator count", false, "number")}
            {field("Available ICU beds", "icu_available", "Enter available ICU beds", false, "number")}

            {field(
              "Available Beds",
              "available_beds",
              "Enter available beds",
              false,
              "number"
            )}
          </div>
        </Card>

        <Card
          title="Documents"
          icon="records"
          className="mt0"
        >
          <div
            className="grid g2"
            style={{ gap: 14 }}
          >
            {field(
              "Registration Certificate URL",
              "license_document_url",
              "https://...",
              false,
              "url"
            )}

          </div>
          <p className="small">Enter the HTTPS link to the hospital registration certificate.</p>
        </Card>

        <div className="g-formbar">
          <Btn
            variant="outline"
            type="button"
            disabled={saving}
            onClick={() =>
              router.push("/hospitals")
            }
          >
            Cancel
          </Btn>

          <Btn
            variant="danger"
            icon="success"
            type="submit"
            disabled={
              disabled ||
              districts.length === 0
            }
          >
            {saving
              ? "Registering Hospital..."
              : createdId
                ? "Hospital Registered"
                : "Register Hospital"}
          </Btn>
        </div>
      </form>
    </>
  );
}
