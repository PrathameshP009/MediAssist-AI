import { describe, expect, it } from "vitest";
import { readAdminStats, statFor } from "@/services/admin.service";
import { UnexpectedResponseError } from "@/services/api";

describe("Admin overview statistics", () => {
  it("keeps every numeric field under the backend's own name, including nested ones", () => {
    expect(readAdminStats({ message: "ok", total_users: 12, stats: { patients: 9, note: "x" }, list: [1, 2] }))
      .toEqual({ total_users: 12, patients: 9 });
  });
  it("fills a card only from a field named after it", () => {
    const stats = { total_users: 12, patients_count: 9, registered_doctors: 3, pending_doctors: 2 };
    expect(statFor(stats, "Total users")).toBe("total_users");
    expect(statFor(stats, "Patients")).toBe("patients_count");
    expect(statFor(stats, "Doctors")).toBe("registered_doctors");
    expect(statFor(stats, "Appointments")).toBeUndefined();
    expect(statFor(stats, "Pending verification")).toBeUndefined();
  });
  it("reports an answer with no figures instead of showing blanks", () => {
    expect(() => readAdminStats({ message: "Welcome admin" })).toThrow(UnexpectedResponseError);
    expect(() => readAdminStats("ok")).toThrow(UnexpectedResponseError);
  });
});
