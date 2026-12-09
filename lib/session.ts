
"use client";

let refreshPromise: Promise<boolean> | null = null;

function getCsrfToken(): string {
  const cookie = document.cookie
    .split("; ")
    .find((item) =>
      item.startsWith("aambu-csrf=")
    );

  return cookie
    ? decodeURIComponent(
        cookie.substring("aambu-csrf=".length)
      )
    : "";
}

async function renewSession(): Promise<boolean> {
  try {
    const csrf = getCsrfToken();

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

    return response.ok;
  } catch {
    return false;
  }
}

export function refreshSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    if (!navigator.locks) {
      return false;
    }

    return navigator.locks.request(
      "aambu-session-refresh",
      async () => {
        const response = await fetch(
          "/api/bridge/me",
          {
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        if (response.ok) return true;

        if (response.status !== 401) {
          return false;
        }

        return renewSession();
      }
    );
  })()
    .catch(() => false)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export async function sessionFetch(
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

  const renewed = await refreshSession();

  if (!renewed) {
    return response;
  }

  return fetch(url, requestOptions);
}
