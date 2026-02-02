let csrfToken = "";

/** Safely parse JSON from a Response. Returns {} on empty or invalid body to avoid "Unexpected end of JSON input". */
export async function getJsonSafe(res) {
  const text = await res.text();
  if (!text || !text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

/** Read CSRF token from cookie (set by backend on previous response). */
function getCsrfFromCookie() {
  const match = document.cookie.match(/te_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1].trim()) : "";
}

export async function ensureCsrf() {
  if (csrfToken) return csrfToken;
  try {
    const res = await fetch("/api/csrf", { credentials: "include" });
    if (res.ok) {
      const data = await getJsonSafe(res);
      if (data.csrfToken) {
        csrfToken = data.csrfToken;
        return csrfToken;
      }
    }
    const fromCookie = getCsrfFromCookie();
    if (fromCookie) {
      csrfToken = fromCookie;
      return csrfToken;
    }
    throw new Error("Can't reach the server. Make sure the backend is running (e.g. port 4200).");
  } catch (err) {
    if (err.message.includes("Can't reach")) throw err;
    const fromCookie = getCsrfFromCookie();
    if (fromCookie) {
      csrfToken = fromCookie;
      return csrfToken;
    }
    throw new Error("Can't reach the server. Make sure the backend is running (e.g. port 4200).");
  }
}

export async function apiFetch(path, options = {}) {
  const opts = { ...options };
  const method = (opts.method || "GET").toUpperCase();
  const headers = new Headers(opts.headers || {});

  if (method !== "GET" && method !== "HEAD") {
    const token = await ensureCsrf();
    headers.set("X-CSRF-Token", token);
  } else if (!csrfToken) {
    await ensureCsrf().catch(() => {});
  }

  if (!headers.has("Content-Type") && opts.body && !(opts.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(path, {
    ...opts,
    headers,
    credentials: "include",
  });
}

export function resetCsrf() {
  csrfToken = "";
}
