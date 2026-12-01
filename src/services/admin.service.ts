import { api, endpoint, UnexpectedResponseError } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { AdminUser, Appointment, DashboardStats, Doctor, PendingDoctor } from "@/types";

const FEATURE = "Pending doctor approvals";

/**
 * GET /admin/doctors/pending has no response schema in OpenAPI. Rows are read with the backend's
 * user field names (id, full_name, email); the list may be the body itself or one array inside it.
 * Anything else is an error, never an empty list.
 */
export function normalizePendingDoctors(raw: unknown): PendingDoctor[] {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? Object.values(raw).find((v) => Array.isArray(v))
      : undefined;
  if (!Array.isArray(list)) throw new UnexpectedResponseError(FEATURE);
  return list.map((row: unknown) => {
    const r = (row && typeof row === "object" ? row : {}) as Record<string, unknown>;
    const id = r["id"] ?? r["doctor_id"] ?? r["user_id"];
    if (typeof id !== "number" && typeof id !== "string") throw new UnexpectedResponseError(FEATURE);
    return {
      id: String(id),
      name: typeof r["full_name"] === "string" ? r["full_name"] : "",
      email: typeof r["email"] === "string" ? r["email"] : "",
    };
  });
}

export const adminService = {
  async stats(): Promise<DashboardStats> {
    const { data } = await api.get(endpoint(ENDPOINTS.admin.stats, "Platform statistics"));
    return data;
  },
  async users(): Promise<AdminUser[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.admin.users, "User management"));
    return data;
  },
  async doctors(): Promise<Doctor[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.admin.doctors, "Doctor management"));
    return data;
  },
  async pendingDoctors(): Promise<PendingDoctor[]> {
    const { data } = await api.get<unknown>(endpoint(ENDPOINTS.admin.pendingDoctors, FEATURE));
    return normalizePendingDoctors(data);
  },
  async approveDoctor(id: string) {
    await api.patch(endpoint(ENDPOINTS.admin.approveDoctor, "Doctor approval", { id }));
  },
  async rejectDoctor(id: string) {
    await api.patch(endpoint(ENDPOINTS.admin.rejectDoctor, "Doctor rejection", { id }));
  },
  async appointments(): Promise<Appointment[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.admin.appointments, "Appointment overview"));
    return data;
  },
};
