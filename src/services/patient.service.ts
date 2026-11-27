import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { DashboardStats, PatientProfile } from "@/types";

export const patientService = {
  async profile(): Promise<PatientProfile> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.profile, "Patient profile"));
    return data;
  },
  async updateProfile(p: PatientProfile) {
    await api.put(endpoint(ENDPOINTS.patients.profile, "Patient profile"), p);
  },
  async history(): Promise<Array<Record<string, unknown>>> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.history, "Medical history"));
    return data;
  },
  async stats(): Promise<DashboardStats> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.stats, "Dashboard statistics"));
    return data;
  },
  async doctorPatients(): Promise<Array<Record<string, unknown>>> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.doctorPatients, "Authorized patients"));
    return data;
  },
  async consultations(): Promise<Array<Record<string, unknown>>> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.consultations, "Consultation history"));
    return data;
  },
  async doctorStats(): Promise<DashboardStats> {
    const { data } = await api.get(endpoint(ENDPOINTS.patients.doctorStats, "Doctor statistics"));
    return data;
  },
};
