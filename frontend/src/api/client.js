// Shared HTTP client used by both public and admin API modules.
export const API_BASE = import.meta.env.VITE_API_BASE || window.location.origin;
export const TOKEN_KEY = "adminToken";

export async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem(TOKEN_KEY);
  if (auth && token) headers.Authorization = token;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    // Expired/invalid session on an admin call -> back to login
    if (auth && res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = "/login";
    }
    const text = await res.text();
    let message = text;
    try { message = JSON.parse(text).error || text; } catch { /* plain text */ }
    throw new Error(message || `Request failed: ${res.status}`);
  }
  return res.json();
}
