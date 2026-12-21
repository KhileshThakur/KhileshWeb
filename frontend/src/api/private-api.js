import { request } from "./client";
import { RESOURCES } from "./resources";

export const login = (credentials) =>
  request("/api/auth/login", { method: "POST", body: credentials });

// api.developer.skills.create / update / delete (and so on for every resource)
const adminCrud = (base) => ({
  create: (data) => request(base, { method: "POST", body: data, auth: true }),
  update: (id, data) => request(`${base}/${id}`, { method: "PUT", body: data, auth: true }),
  delete: (id) => request(`${base}/${id}`, { method: "DELETE", auth: true }),
});

export const api = {
  ...Object.fromEntries(
    Object.entries(RESOURCES).map(([group, names]) => [
      group,
      Object.fromEntries(names.map((name) => [name, adminCrud(`/api/${group}/${name}`)])),
    ])
  ),
  // Profile is a singleton: update only
  profile: {
    update: (data) => request("/api/profile", { method: "PATCH", body: data, auth: true }),
  },
};
