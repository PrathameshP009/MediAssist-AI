import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { Appointment, BookAppointmentPayload } from "@/types";

export const appointmentService = {
  async mine(): Promise<Appointment[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.appointments.mine, "Appointments"));
    return data;
  },
  /** Double booking is rejected by the backend (409/422); the UI shows its message. */
  async book(p: BookAppointmentPayload): Promise<Appointment> {
    const { data } = await api.post(endpoint(ENDPOINTS.appointments.book, "Appointment booking"), p);
    return data;
  },
  async cancel(id: string) {
    await api.post(endpoint(ENDPOINTS.appointments.cancel, "Cancel appointment", { id }));
  },
  async respond(id: string, action: "accept" | "reject") {
    await api.post(endpoint(ENDPOINTS.appointments.respond, "Respond to appointment", { id }), { action });
  },
};
