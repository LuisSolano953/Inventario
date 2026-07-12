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
  delete: (path) => request(path, { method: "DELETE" }),

  // Categorías helpers
  getCategories: () => request('/categorias'),
  createCategory: (payload) => request('/categorias', { method: "POST", body: payload }),
  updateCategory: (id, payload) => request(`/categorias/${id}`, { method: "PUT", body: payload }),
  deleteCategory: (id) => request(`/categorias/${id}`, { method: "DELETE" }),

  // Optional products helper (kept for other pages)
  getProducts: () => request('/productos')
};

// Named exports for backward compatibility
export const getCategories = () => api.getCategories();
export const createCategory = (payload) => api.createCategory(payload);
export const updateCategory = (id, payload) => api.updateCategory(id, payload);
export const deleteCategory = (id) => api.deleteCategory(id);