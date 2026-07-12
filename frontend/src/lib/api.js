// src/lib/api.js
// Helper that centralises all fetch calls to the Node backend.
// The base URL can be overridden with the env var NEXT_PUBLIC_API_URL.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/** Generic request wrapper */
async function request(path, { method = "GET", body = null, params = null } = {}) {
  let url = `${BASE_URL}${path}`;
  if (params) {
    const qs = new URLSearchParams(params).toString();
    url += `?${qs}`;
  }

  const opts = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || "API error");
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export const api = {
  /** GET – optional query params */
  get: (path, params) => request(path, { params }),

  /** POST – send JSON payload */
  post: (path, payload) => request(path, { method: "POST", body: payload }),

  /** PUT – replace resource */
  put: (path, payload) => request(path, { method: "PUT", body: payload }),

  /** PATCH – partial update */
  patch: (path, payload) => request(path, { method: "PATCH", body: payload }),

  /** DELETE */
  del: (path) => request(path, { method: "DELETE" }),
};

// Optional convenience – keep the old getProducts example for backward compatibility
export async function getProducts() {
  const { data, error } = await api.get("/products");
  if (error) throw error;
  return data;
}