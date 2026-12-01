import axios, { AxiosError } from "axios";
import { ENDPOINTS } from "./endpoints";

export const API_BASE_URL =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "http://127.0.0.1:8000";

const TOKEN_KEY = "mediassist.token";

/** Access token lives in sessionStorage (cleared when the tab closes). Passwords are never stored. */
export const tokenStore = {
  get: (): string | null => (typeof window === "undefined" ? null : sessionStorage.getItem(TOKEN_KEY)),
  set: (t: string) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 180_000 });

let unauthorizedHandler: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  unauthorizedHandler = fn;
};

/** The sign-in request itself: its 401 means rejected credentials, not an expired session. */
const isLoginRequest = (url: string | undefined) => !!ENDPOINTS.auth.login && url === ENDPOINTS.auth.login;

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  // Never attach a leftover token to a fresh sign-in.
  if (token && !isLoginRequest(config.url)) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !isLoginRequest(error.config?.url)) unauthorizedHandler?.();
    return Promise.reject(error);
  },
);

export class PendingIntegrationError extends Error {
  constructor(public feature: string) {
    super(`${feature} is not connected to the backend yet.`);
    this.name = "PendingIntegrationError";
  }
}

export function endpoint(path: string | null, feature: string, params: Record<string, string> = {}): string {
  if (!path) throw new PendingIntegrationError(feature);
  return Object.entries(params).reduce((p, [k, v]) => p.replace(`{${k}}`, encodeURIComponent(v)), path);
}

/** The backend answered 2xx, but not in a shape this screen can read. Never shown as "empty". */
export class UnexpectedResponseError extends Error {
  constructor(feature: string) {
    super(`${feature}: the server answered, but not in the expected format, so nothing is shown.`);
    this.name = "UnexpectedResponseError";
  }
}

export const isPending = (e: unknown): e is PendingIntegrationError => e instanceof PendingIntegrationError;

/** Safe, user-facing message for any API failure (no stack traces or raw payloads). */
export function apiErrorMessage(e: unknown): string {
  if (isPending(e) || e instanceof UnexpectedResponseError) return e.message;
  if (axios.isCancel(e)) return "Request cancelled.";
  if (axios.isAxiosError(e)) {
    if (!e.response) {
      return e.code === "ECONNABORTED"
        ? "The server took too long to respond. Please try again."
        : `Can't reach the MediAssist server at ${API_BASE_URL}. Check that it is running and CORS allows this site.`;
    }
    const data = e.response.data as { detail?: unknown; message?: unknown } | undefined;
    const detail = data?.detail;
    switch (e.response.status) {
      case 401:
        if (isLoginRequest(e.config?.url)) return typeof detail === "string" ? detail : "Incorrect email or password.";
        return "Your session has expired. Please sign in again.";
      case 403: return "You don't have permission to do that.";
      case 404: return "The requested resource was not found.";
      case 422:
        if (Array.isArray(detail)) {
          return detail
            .map((d: { msg?: string; loc?: unknown[] }) => `${String(d.loc?.slice(-1)[0] ?? "field")}: ${d.msg ?? "invalid"}`)
            .join("; ");
        }
        return typeof detail === "string" ? detail : "Some fields are invalid.";
      default:
        if (e.response.status >= 500) return "The server ran into a problem. Please try again shortly.";
        if (typeof detail === "string") return detail;
        if (typeof data?.message === "string") return data.message;
    }
  }
  return "Something went wrong. Please try again.";
}
