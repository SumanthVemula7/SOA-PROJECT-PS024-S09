// Small fetch wrapper for the API gateway.
// All paths start with /api and are proxied to http://localhost:8080 by Vite.

const TOKEN_KEY = "fleet.token";
let token = loadToken();
let onUnauthorized = () => {};
let onInstancePort = () => {};

function loadToken() {
  try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function getToken() { return token; }

export function setToken(t) {
  token = t;
  try { t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
}

/** Called when the gateway answers 401 for a logged-in user (expired/invalid token). */
export function setUnauthorizedHandler(fn) { onUnauthorized = fn; }

/** Called with the X-Instance-Port header so the UI can show which instance answered. */
export function setInstancePortHandler(fn) { onInstancePort = fn; }

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export async function api(method, path, body) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const port = res.headers.get("X-Instance-Port");
  if (port) onInstancePort(port);

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (res.status === 401 && token && !path.startsWith("/api/auth/login")) {
    onUnauthorized();
    throw new ApiError("Your session expired - please log in again.", 401);
  }
  if (!res.ok) {
    let msg = (data && (data.message || data.error)) || "HTTP " + res.status;
    if (data && Array.isArray(data.fieldErrors) && data.fieldErrors.length) {
      msg += ": " + data.fieldErrors
        .map((f) => (f.field ? f.field + " " : "") + (f.message || f.defaultMessage || ""))
        .join(", ");
    }
    if (res.status === 403) msg = "Not allowed for your role. " + msg;
    if (res.status === 502 || res.status === 503) msg = "Service unavailable - is it running? " + msg;
    throw new ApiError(msg, res.status);
  }
  return data;
}

// ---- endpoint helpers ----
export const auth = {
  login: (username, password) => api("POST", "/api/auth/login", { username, password }),
  register: (username, password, role) => api("POST", "/api/auth/register", { username, password, role }),
  me: () => api("GET", "/api/auth/me")
};

export const vehiclesApi = {
  list: () => api("GET", "/api/vehicles"),
  create: (v) => api("POST", "/api/vehicles", v),
  update: (id, v) => api("PUT", `/api/vehicles/${id}`, v),
  setStatus: (id, status) => api("PATCH", `/api/vehicles/${id}/status`, { status }),
  remove: (id) => api("DELETE", `/api/vehicles/${id}`)
};

export const tripsApi = {
  list: () => api("GET", "/api/trips"),
  create: (t) => api("POST", "/api/trips", t),
  action: (id, act) => api("PATCH", `/api/trips/${id}/${act}`) // start | complete | cancel
};

export const maintenanceApi = {
  list: () => api("GET", "/api/maintenance"),
  create: (m) => api("POST", "/api/maintenance", m),
  start: (id) => api("PATCH", `/api/maintenance/${id}/start`),
  resolve: (id, resolutionNotes) => api("PATCH", `/api/maintenance/${id}/resolve`, { resolutionNotes }),
  cancel: (id) => api("PATCH", `/api/maintenance/${id}/cancel`)
};

export const VEHICLE_TYPES = ["TRUCK", "VAN", "TRAILER", "PICKUP", "MOTORBIKE"];
export const VEHICLE_STATUSES = ["AVAILABLE", "ON_TRIP", "UNDER_MAINTENANCE", "OUT_OF_SERVICE"];
export const ROLES = ["ADMIN", "DISPATCHER", "DRIVER"];
