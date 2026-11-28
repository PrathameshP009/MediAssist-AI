import { ENDPOINTS } from "./endpoints";

export interface EndpointEntry { key: string; path: string | null }
export function endpointInventory(): EndpointEntry[] {
  return Object.entries(ENDPOINTS).flatMap(([group, entries]) =>
    typeof entries === "object" && entries !== null
      ? Object.entries(entries).map(([name, path]) => ({ key: `${group}.${name}`, path }))
      : [],
  );
}

export function inspectApiUrl(raw: string, origin: string) {
  try {
    const url = new URL(raw);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      return { valid: false, display: "Invalid or unsafe API URL", issue: "Use an HTTP(S) base URL without credentials, query parameters or fragments." };
    }
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    const site = new URL(origin);
    const mixed = site.protocol === "https:" && url.protocol === "http:" && !local;
    return {
      valid: !mixed,
      display: url.href,
      issue: mixed ? "HTTPS pages cannot check a remote HTTP API. Configure an HTTPS FastAPI URL."
        : local && !["localhost", "127.0.0.1", "[::1]"].includes(site.hostname)
          ? "This URL points to the device viewing this page, not your deployed server. Use a public HTTPS URL for other users."
          : "",
    };
  } catch {
    return { valid: false, display: "Invalid API URL", issue: "Configure a complete HTTP(S) FastAPI base URL." };
  }
}

export interface ProbeResult {
  state: "reachable" | "blocked" | "timeout" | "cancelled";
  status?: number;
}

/** Isolated from Axios: no session, credentials, patient payloads or response bodies. */
export async function probeApi(url: string, method: "HEAD" | "OPTIONS", signal: AbortSignal, fetcher: typeof fetch = fetch): Promise<ProbeResult> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener("abort", cancel, { once: true });
  if (signal.aborted) controller.abort();
  let timedOut = false;
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 10_000);
  try {
    const response = await fetcher(url, {
      method, mode: "cors", credentials: "omit", cache: "no-store", redirect: "error",
      referrerPolicy: "no-referrer", signal: controller.signal,
      // OPTIONS + JSON triggers the browser's preflight without sending a chat message.
      ...(method === "OPTIONS" ? { headers: { "Content-Type": "application/json" } } : {}),
    });
    const status = response.status;
    if (response.body) await response.body.cancel();
    return { state: "reachable", status };
  } catch {
    return { state: timedOut ? "timeout" : signal.aborted ? "cancelled" : "blocked" };
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", cancel);
  }
}

export function chatProbeUrl(base: string): string | null {
  const path = ENDPOINTS.chat.send;
  return path ? `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}` : null;
}