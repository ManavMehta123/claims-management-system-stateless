const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : null;
  if (!res.ok) {
    const err = new Error(body?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = body?.details;
    err.body = body;
    throw err;
  }
  return body;
}

export const api = {
  // Policyholders
  listPolicyholders: () => request("/policyholders"),
  getPolicyholder: (id) => request(`/policyholders/${id}`),
  createPolicyholder: (data) => request("/policyholders", { method: "POST", body: JSON.stringify(data) }),
  updatePolicyholder: (id, data) => request(`/policyholders/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePolicyholder: (id) => request(`/policyholders/${id}`, { method: "DELETE" }),

  // Policies
  listPolicies: (policyholderId) =>
    request(`/policies${policyholderId ? `?policyholderId=${policyholderId}` : ""}`),
  getPolicy: (id) => request(`/policies/${id}`),
  createPolicy: (data) => request("/policies", { method: "POST", body: JSON.stringify(data) }),
  updatePolicy: (id, data) => request(`/policies/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePolicy: (id) => request(`/policies/${id}`, { method: "DELETE" }),

  // Claims
  listClaims: (policyId) => request(`/claims${policyId ? `?policyId=${policyId}` : ""}`),
  getClaim: (id) => request(`/claims/${id}`),
  createClaim: (data) => request("/claims", { method: "POST", body: JSON.stringify(data) }),
  updateClaim: (id, data) => request(`/claims/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteClaim: (id) => request(`/claims/${id}`, { method: "DELETE" }),

  health: async () => {
    const res = await fetch("/health");
    return res.json();
  },
};
