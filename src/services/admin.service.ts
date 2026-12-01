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

/**
 * GET /admin/dashboard has no response schema in OpenAPI. Every numeric field the backend sends is
 * kept under its own name (nested objects are walked); nothing is renamed or invented here.
 */
export function readAdminStats(raw: unknown): DashboardStats {
  const out: DashboardStats = {};
  const walk = (value: unknown, path: string[]) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return;
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === "number" && Number.isFinite(v)) out[k in out ? [...path, k].join("_") : k] = v;
      else walk(v, [...path, k]);
    }
  };
  walk(raw, []);
  if (Object.keys(out).length === 0) throw new UnexpectedResponseError("Platform statistics");
  return out;
}

const FILLER = new Set(["total", "registered", "count", "number", "num", "of", "all"]);
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !FILLER.has(w)).join(" ");

/**
 * The field for a dashboard card: one whose name is the card's label, ignoring case, separators and
 * counting words ("total_users", "patients_count"). No match means the card stays blank.
 */
export function statFor(stats: DashboardStats, label: string): string | undefined {
  return Object.keys(stats).find((k) => words(k) === words(label));
}

export const adminService = {
  async stats(): Promise<DashboardStats> {
    const { data } = await api.get<unknown>(endpoint(ENDPOINTS.admin.stats, "Platform statistics"));
    return readAdminStats(data);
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
