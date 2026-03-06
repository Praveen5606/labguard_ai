/**
 * LabGuard AI – API helper
 * All fetch calls go through here so the base URL is defined in one place.
 */

const API_BASE = "http://127.0.0.1:5000";

/**
 * Make an authenticated API request.
 * @param {string} path       - e.g. "/api/reports"
 * @param {object} [options]  - fetch options (method, body, headers …)
 * @returns {Promise<object>} - parsed JSON response
 */
async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("lg_token");

  const headers = {
    ...(options.headers || {}),
  };

  // Only set Content-Type for JSON bodies (not for FormData)
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

/** Convenience wrappers ---------------------------------------- */

function apiGet(path) {
  return apiRequest(path, { method: "GET" });
}

function apiPost(path, body) {
  return apiRequest(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function apiPut(path, body) {
  return apiRequest(path, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

function apiPostForm(path, formData) {
  return apiRequest(path, {
    method: "POST",
    body: formData,       // FormData – no Content-Type header
  });
}
