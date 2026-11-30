import { describe, expect, it, vi } from "vitest";
import { chatProbeUrl, endpointInventory, inspectApiUrl, probeApi } from "@/services/diagnostics";
import { API_BASE_URL } from "@/services/api";

describe("Privacy-safe backend diagnostics", () => {
  it("uses the supplied local API by default and permits environment overrides", () => {
    expect(API_BASE_URL).toBe(import.meta.env["VITE_API_BASE_URL"] ?? "http://127.0.0.1:8000");
  });
  it("lists null endpoints as pending and preserves the confirmed chat path", () => {
    const inventory = endpointInventory();
    expect(inventory.find((entry) => entry.key === "auth.logout")?.path).toBeNull();
    expect(inventory.find((entry) => entry.key === "chat.send")?.path).toBe("/agent-chat");
    expect(inventory.some((entry) => entry.key === "loginFormat")).toBe(false);
  });
  it("uses the configured base path for the confirmed chat probe", () => {
    expect(chatProbeUrl("https://api.example.test/v1/")).toBe("https://api.example.test/v1/agent-chat");
  });
  it("rejects URLs that could expose credentials or private query values", () => {
    for (const url of ["https://name:password@example.test", "https://example.test?patient=123", "https://example.test#token", "file:///tmp/api"]) {
      const result = inspectApiUrl(url, "https://app.example.test");
      expect(result.valid).toBe(false);
      expect(result.display).not.toContain("password");
      expect(result.display).not.toContain("123");
    }
  });
  it("blocks remote mixed content and warns about localhost on a deployed frontend", () => {
    expect(inspectApiUrl("http://api.example.test", "https://app.example.test").valid).toBe(false);
    expect(inspectApiUrl("http://localhost:8000", "https://app.example.test").issue).not.toBe("");
  });
  it("sends only HEAD/OPTIONS without credentials, authorization, referrers or patient bodies", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 405 }));
    for (const method of ["HEAD", "OPTIONS"] as const) {
      expect(await probeApi("https://api.example.test", method, new AbortController().signal, fetcher)).toEqual({ state: "reachable", status: 405 });
    }
    for (const [, options] of fetcher.mock.calls) {
      expect(options?.credentials).toBe("omit");
      expect(options?.body).toBeUndefined();
      expect(options?.referrerPolicy).toBe("no-referrer");
      expect(new Headers(options?.headers).has("Authorization")).toBe(false);
    }
  });
  it("does not read or expose server response content", async () => {
    const response = new Response("private patient data");
    const json = vi.spyOn(response, "json");
    const text = vi.spyOn(response, "text");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response);
    const result = await probeApi("https://api.example.test", "OPTIONS", new AbortController().signal, fetcher);
    expect(json).not.toHaveBeenCalled();
    expect(text).not.toHaveBeenCalled();
    expect(result).toEqual({ state: "reachable", status: 200 });
  });
  it("does not mislabel ambiguous browser failures as confirmed CORS failures", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await probeApi("https://api.example.test", "HEAD", new AbortController().signal, fetcher)).toEqual({ state: "blocked" });
  });
});