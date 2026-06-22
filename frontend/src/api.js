const API_BASE = "http://localhost:4000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  me: (token) => request("/auth/me", { token }),

  getServices: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/services${qs ? `?${qs}` : ""}`);
  },
  getCategories: () => request("/services/categories"),
  getMyServices: (token) => request("/services/mine", { token }),
  createService: (token, body) => request("/services", { method: "POST", body, token }),
  updateService: (token, id, body) => request(`/services/${id}`, { method: "PUT", body, token }),

  checkout: (token, body) => request("/orders", { method: "POST", body, token }),
  getMyOrders: (token) => request("/orders/mine", { token }),
  getReceivedOrders: (token) => request("/orders/received", { token }),

  getAdminUsers: (token) => request("/admin/users", { token }),
  getAdminOverview: (token) => request("/admin/overview", { token }),
};
