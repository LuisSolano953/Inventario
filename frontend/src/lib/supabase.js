// src/lib/supabase.js
// Simple shim that mimics a subset of the Supabase client API using the backend REST endpoints.
// Only the methods used in the current frontend code are implemented: from().select(), .order(), .ilike(), .eq(), .insert(), .update(), .delete()
// The backend is expected to expose RESTful routes under the base URL defined in NEXT_PUBLIC_API_URL.

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:4000/api";

function buildQueryParams(params) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) sp.append(k, v);
  });
  const str = sp.toString();
  return str ? `?${str}` : "";
}

function createBuilder(table) {
  let _filters = [];
  let _order = null;
  let _selectFields = "*";
  let _payload = null;
  let _method = "GET"; // default for select

  const exec = async () => {
    try {
      // Build URL
      let url = `${API_BASE}/${table}`;
      const query = {};

      // Apply filters (eq and ilike) as query parameters
      _filters.forEach(f => {
        if (f.op === "=") {
          query[f.col] = f.value;
        } else if (f.op === "ilike") {
          // Using a simple convention: col_ilike=pattern
          query[`${f.col}_ilike`] = f.value;
        }
      });

      // Ordering
      if (_order) {
        query["order"] = _order.col;
        query["direction"] = _order.asc ? "asc" : "desc";
      }

      // Selected fields (only used for GET)
      if (_method === "GET" && _selectFields && _selectFields !== "*") {
        query["fields"] = _selectFields;
      }

      // Attach query string
      url += buildQueryParams(query);

      const options = {
        method: _method,
        headers: {
          "Content-Type": "application/json",
        },
      };
      if (_method !== "GET" && _payload) {
        options.body = JSON.stringify(_payload);
      }

      const res = await fetch(url, options);
      const data = await res.json();
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const builder = {
    select(fields = "*") {
      _selectFields = fields;
      _method = "GET";
      return exec();
    },
    insert(payload) {
      _payload = payload;
      _method = "POST";
      return exec();
    },
    update(payload) {
      _payload = payload;
      // update will be performed with PUT after eq() provides identifiers
      _method = "PUT";
      return this; // chain eq then later call .then via exec()
    },
    delete() {
      _method = "DELETE";
      return exec();
    },
    eq(col, value) {
      _filters.push({ col, op: "=", value });
      return this;
    },
    ilike(col, pattern) {
      _filters.push({ col, op: "ilike", value: pattern });
      return this;
    },
    order(col, { ascending = true } = {}) {
      _order = { col, asc: ascending };
      return this;
    },
    // Allow awaiting the builder after configuration (e.g., after update+eq)
    async then(resolve, reject) {
      const result = await exec();
      if (result.error) reject ? reject(result) : undefined;
      else resolve ? resolve(result) : undefined;
    },
    // For compatibility with destructuring { data, error } = await builder
    async catch(reject) {
      const result = await exec();
      if (result.error) reject(result);
    },
  };
  return builder;
}

export const supabase = {
  from(table) {
    return createBuilder(table);
  },
};