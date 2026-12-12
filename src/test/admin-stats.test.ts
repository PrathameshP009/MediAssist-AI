import { describe, expect, it } from "vitest";
import { readAdminStats, STAT_FIELDS } from "@/services/admin.service";
import { UnexpectedResponseError } from "@/services/api";

// The user's real sample response from GET /admin/dashboard.
const SAMPLE = {
  message: "Welcome to MediAssist AI Admin Dashboard", admin: "MediAssist Admin",
  total_patients: 3, total_doctors: 6, pending_doctors: 3, approved_doctors: 2, rejected_doctors: 1,
};

describe("Admin overview statistics", () => {
  it("reads the backend's figures under their own names", () => {
    expect(readAdminStats(SAMPLE)).toEqual({ total_patients: 3, total_doctors: 6, pending_doctors: 3, approved_doctors: 2, rejected_doctors: 1 });
  });
  it("maps cards to the exact response fields and leaves unsent figures blank", () => {
    const stats = readAdminStats(SAMPLE);
    expect(stats[STAT_FIELDS.Patients]).toBe(3);
    expect(stats[STAT_FIELDS.Doctors]).toBe(6);
    expect(stats[STAT_FIELDS["Pending verification"]]).toBe(3);
    expect(STAT_FIELDS["Total users"]).toBeNull();
    expect(STAT_FIELDS.Appointments).toBeNull();
  });
  it("reports an answer with no figures instead of showing blanks", () => {
    expect(() => readAdminStats({ message: "Welcome admin" })).toThrow(UnexpectedResponseError);
    expect(() => readAdminStats("ok")).toThrow(UnexpectedResponseError);
  });
});
