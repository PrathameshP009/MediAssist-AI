import { describe, expect, it } from "vitest";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { adminService, normalizePendingDoctors } from "@/services/admin.service";
import { api, apiErrorMessage, tokenStore, UnexpectedResponseError } from "@/services/api";

const calls: Array<{ method: string | undefined; url: string | undefined; auth: unknown }> = [];
function respond(status: number, data: unknown) {
  calls.length = 0;
  api.defaults.adapter = (config: InternalAxiosRequestConfig) => {
    calls.push({ method: config.method, url: config.url, auth: config.headers.get("Authorization") });
    const response = { status, statusText: "", headers: {}, config, data };
    return status < 400 ? Promise.resolve(response) : Promise.reject(new AxiosError(String(status), "ERR_BAD_REQUEST", config, null, response));
  };
}

describe("Pending doctor approvals", () => {
  it("reads doctors with the backend's field names, as a bare list or a wrapped one", () => {
    const row = { id: 7, full_name: "Dr. Asha Rao", email: "asha@example.com", role: "doctor", is_approved: false, is_rejected: false };
    const expected = [{ id: "7", name: "Dr. Asha Rao", email: "asha@example.com" }];
    expect(normalizePendingDoctors([row])).toEqual(expected);
    expect(normalizePendingDoctors({ count: 1, pending_doctors: [row] })).toEqual(expected);
    expect(normalizePendingDoctors([])).toEqual([]);
  });
  it("reports an unreadable answer instead of showing an empty list", () => {
    expect(() => normalizePendingDoctors({ message: "ok" })).toThrow(UnexpectedResponseError);
    expect(() => normalizePendingDoctors([{ full_name: "No id" }])).toThrow(UnexpectedResponseError);
  });
  it("fetches the list with the admin bearer token and approves/rejects with PATCH", async () => {
    tokenStore.set("admin-token");
    respond(200, []);
    await adminService.pendingDoctors();
    await adminService.approveDoctor("7");
    await adminService.rejectDoctor("8");
    expect(calls).toEqual([
      { method: "get", url: "/admin/doctors/pending", auth: "Bearer admin-token" },
      { method: "patch", url: "/admin/doctors/7/approve", auth: "Bearer admin-token" },
      { method: "patch", url: "/admin/doctors/8/reject", auth: "Bearer admin-token" },
    ]);
  });
  it("surfaces a 403 as a permission error", async () => {
    respond(403, { detail: "Admin access required" });
    const err = await adminService.pendingDoctors().catch((e: unknown) => e);
    expect(apiErrorMessage(err)).toBe("You don't have permission to do that.");
  });
});
