import { describe, expect, it, vi } from "vitest";
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { api, apiErrorMessage, setUnauthorizedHandler } from "@/services/api";

function reject401(url: string, detail: string) {
  api.defaults.adapter = (config: InternalAxiosRequestConfig) =>
    Promise.reject(new AxiosError("401", "ERR_BAD_REQUEST", config, null, {
      status: 401, statusText: "Unauthorized", headers: {}, config, data: { detail },
    }));
  return api.request({ url, method: "post", headers: new AxiosHeaders() }).catch((e: unknown) => e);
}

describe("401 handling", () => {
  it("shows the backend's credential error for a rejected sign-in, without ending a session", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    const err = await reject401("/login", "Incorrect email or password");
    expect(apiErrorMessage(err)).toBe("Incorrect email or password");
    expect(handler).not.toHaveBeenCalled();
  });
  it("still treats a 401 on a protected request as an expired session", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    const err = await reject401("/me", "Invalid or expired authentication token");
    expect(apiErrorMessage(err)).toBe("Your session has expired. Please sign in again.");
    expect(handler).toHaveBeenCalledOnce();
  });
});
