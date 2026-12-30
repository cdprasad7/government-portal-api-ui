/** Only retry safe reads. A failed write may already have committed. */
export async function backendFetch(url: URL, init: RequestInit, timeoutMs = 30000): Promise<Response> {
  const read = (init.method || "GET").toUpperCase() === "GET";
  const deadline = Date.now() + timeoutMs;
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const remaining = Math.max(1, deadline - Date.now());
    const retry = read && attempt === 0;
    const timer = setTimeout(() => controller.abort(new Error("Backend request timed out")),
      retry ? Math.ceil(remaining / 2) : remaining);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      if (!retry || ![502,503,504].includes(response.status) || response.headers.has("retry-after")) {
        return response;
      }
      await response.body?.cancel();
    } catch (error) {
      if (!retry) throw error;
    } finally {
      clearTimeout(timer);
    }
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random()*200));
  }
}
