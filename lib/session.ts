
"use client";

let refreshPromise: Promise<boolean> | null = null;
const pendingReads = new Map<string, Promise<Response>>();

export function isGovRole(role: unknown): boolean {
  const normalized = typeof role === "string" ? role.toLowerCase() : "";
  return [
    "gov_user",
    "super_admin",
    "government_officer",
    "government_admin",
  ].includes(normalized);
}

export function isGovAdminRole(role: unknown): boolean {
  const normalized = typeof role === "string" ? role.toLowerCase() : "";
  return ["gov_user", "super_admin", "government_admin"].includes(normalized);
}

export function getGovCsrfToken(): string {
  const cookie = document.cookie
    .split("; ")
    .find((item) =>
      item.startsWith("aambu-gov-csrf=")
    );

  return cookie
    ? decodeURIComponent(
        cookie.substring("aambu-gov-csrf=".length)
      )
    : "";
}

async function renewSession(): Promise<boolean> {
  try {
    const csrf = getGovCsrfToken();

    if (!csrf) return false;

    const response = await fetch(
      "/api/session/refresh",
      {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "x-csrf-token": csrf,
        },
      }
    );

    if (!response.ok && response.status !== 401) throw new Error("Session service unavailable");
    return response.ok;
  } catch {
    throw new Error("Session service unavailable");
  }
}

export function refreshSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const attempt = async () => {
      const response = await fetch("/api/bridge/me", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (response.ok) return true;
      if (response.status !== 401) throw new Error("Session verification unavailable");
      return renewSession();
    };

    if (!navigator.locks) {
      return attempt();
    }

    return navigator.locks.request("aambu-gov-session-refresh", attempt);
  })()
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

async function fetchWithSession(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const requestOptions: RequestInit = {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
  };

  const response = await fetch(
    url,
    requestOptions
  );

  if (response.status !== 401) {
    return response;
  }

  let renewed: boolean;
  try {
    renewed = await refreshSession();
  } catch {
    return Response.json({error:"Session service temporarily unavailable. Please retry."},{status:503});
  }

  if (!renewed) {
    return response;
  }

  return fetch(url, requestOptions);
}

export async function sessionFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const method = (options.method ?? "GET").toUpperCase();
  if (method !== "GET" || !url.startsWith("/api/bridge/") || options.headers || options.body) {
    return fetchWithSession(url, options);
  }
  const signal = options.signal;
  if (signal?.aborted) throw new DOMException("Request cancelled", "AbortError");
  let shared = pendingReads.get(url);
  if (!shared) {
    const request = fetchWithSession(url, { ...options, signal: undefined });
    shared = request.finally(() => { if (pendingReads.get(url) === shared) pendingReads.delete(url); });
    pendingReads.set(url, shared);
  }
  if (!signal) return (await shared).clone();
  return new Promise<Response>((resolve, reject) => {
    const abort = () => reject(new DOMException("Request cancelled", "AbortError"));
    signal.addEventListener("abort", abort, { once: true });
    shared!.then(response => { signal.removeEventListener("abort", abort); if (!signal.aborted) resolve(response.clone()); }, error => { signal.removeEventListener("abort", abort); reject(error); });
  });
}
