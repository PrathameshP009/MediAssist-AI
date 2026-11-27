import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { AdminUser, Appointment, DashboardStats, Doctor } from "@/types";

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
  async verifyDoctor(id: string, approve: boolean) {
    await api.post(endpoint(ENDPOINTS.admin.verifyDoctor, "Doctor verification", { id }), { approve });
  },
  async appointments(): Promise<Appointment[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.admin.appointments, "Appointment overview"));
    return data;
  },
};
