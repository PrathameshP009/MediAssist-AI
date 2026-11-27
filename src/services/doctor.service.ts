import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { Doctor, TimeSlot } from "@/types";

export const doctorService = {
  async list(q?: string): Promise<Doctor[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.doctors.list, "Doctor directory"), { params: q ? { q } : {} });
    return data;
  },
  async slots(doctorId: string, date: string): Promise<TimeSlot[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.doctors.slots, "Available time slots", { id: doctorId }), { params: { date } });
    return data;
  },
  async setAvailability(payload: unknown) {
    await api.put(endpoint(ENDPOINTS.doctors.availability, "Doctor availability"), payload);
  },
};
