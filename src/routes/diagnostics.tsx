import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Activity, Loader2, RotateCw, ShieldCheck, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/app/Logo";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { PageHeader } from "@/components/app/states";
import { API_BASE_URL } from "@/services/api";
import { chatProbeUrl, endpointInventory, inspectApiUrl, probeApi, type ProbeResult } from "@/services/diagnostics";

export const Route = createFileRoute("/diagnostics")({
  head: () => ({ meta: [
    { title: "Backend diagnostics — MediAssist AI" },
    { name: "description", content: "Privacy-safe FastAPI connectivity, CORS and pending integration diagnostics for MediAssist AI." },
    { property: "og:title", content: "Backend diagnostics — MediAssist AI" },
    { property: "og:description", content: "Check FastAPI connectivity and pending integrations without accessing patient records." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Diagnostics,
});

function resultText(result: ProbeResult | null, cors: boolean) {
  if (!result) return "Not checked";
  if (result.state === "cancelled") return "Check cancelled";
  if (result.state === "timeout") return "Timed out after 10 seconds. Check server availability and network access.";
  if (result.state === "blocked") return "No readable response. Possible CORS, DNS, TLS, firewall or connection failure; browsers do not distinguish these reliably.";
  return `HTTP ${result.status}. ${cors
    ? "The browser allowed this OPTIONS/JSON check. This does not verify POST or Authorization permissions."
    : "Server responded and the browser allowed access. A 404 or 405 here does not mean the API is offline."}`;
}

function Diagnostics() {
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState(false);
  const [connection, setConnection] = useState<ProbeResult | null>(null);
  const [cors, setCors] = useState<ProbeResult | null>(null);
  const [checked, setChecked] = useState<string | null>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    setOrigin(window.location.origin);
    return () => active.current?.abort();
  }, []);
  const config = origin ? inspectApiUrl(API_BASE_URL, origin) : null;
  const inventory = endpointInventory();
  const pending = inventory.filter((entry) => entry.path === null);
  const run = async () => {
    if (!config?.valid || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setConnection(null);
    setCors(null);
    const chatUrl = chatProbeUrl(config.display);
    const [headResult, corsResult] = await Promise.all([
      probeApi(config.display, "HEAD", controller.signal),
      chatUrl ? probeApi(chatUrl, "OPTIONS", controller.signal) : Promise.resolve(null),
    ]);
    if (active.current !== controller) return;
    active.current = null;
    setConnection(headResult);
    setCors(corsResult);
    setChecked(new Date().toLocaleTimeString());
    setBusy(false);
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6"><Logo /><ThemeToggle /></div></header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Button variant="ghost" size="sm" asChild className="mb-5"><Link to="/login"><ArrowLeft />Sign in</Link></Button>
        <PageHeader title="Backend diagnostics" actions={busy
          ? <Button variant="outline" onClick={() => active.current?.abort()}><Square />Cancel check</Button>
          : <Button onClick={() => void run()} disabled={!config?.valid}><RotateCw />Run checks</Button>} />
        <div className="mb-6 flex items-start gap-3 border-y py-4 text-sm text-muted-foreground"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" /><p>No patient records, chat messages, passwords or sign-in tokens are sent or displayed. Checks use HEAD and OPTIONS only.</p></div>
        <section className="mb-8 space-y-3" aria-labelledby="configuration-title">
          <h2 id="configuration-title" className="font-semibold">Connection settings</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Configured FastAPI URL</dt><dd className="mt-1 break-all font-mono">{config?.display ?? "Loading configuration…"}</dd></div><div><dt className="text-muted-foreground">Frontend origin</dt><dd className="mt-1 break-all font-mono">{origin || "—"}</dd></div></dl>
          {config?.issue && <p className="rounded-md bg-warning p-3 text-sm text-warning-foreground">{config.issue}</p>}
        </section>
        <section aria-label="Check results" aria-live="polite" className="mb-8 grid gap-4 md:grid-cols-2">
          {([{ title: "Connection", result: connection, cors: false }, { title: "CORS compatibility", result: cors, cors: true }]).map((item) => <article key={item.title} className="rounded-lg border bg-card p-5"><div className="mb-3 flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /><h2 className="font-semibold">{item.title}</h2>{busy && <Loader2 className="h-4 w-4 animate-spin" />}</div><p className="text-sm text-muted-foreground">{busy ? "Checking…" : resultText(item.result, item.cors)}</p></article>)}
          {checked && <p className="text-xs text-muted-foreground md:col-span-2">Last checked: {checked}</p>}
        </section>
        <section className="mb-8 border-y py-5"><h2 className="mb-3 font-semibold">Connection troubleshooting</h2><ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground"><li>Confirm FastAPI is running at the configured URL and reachable from this device.</li><li>Allow the frontend origin above in FastAPI CORS, including POST, OPTIONS, Content-Type and Authorization. Error responses need CORS headers too.</li><li>Use a public HTTPS API URL for deployment; localhost refers to each visitor’s device.</li><li>If a check fails, inspect the browser’s Network panel and FastAPI logs to distinguish CORS from network or certificate errors.</li></ul></section>
        <section aria-labelledby="pending-title"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 id="pending-title" className="font-semibold">Pending API endpoints</h2><span className="text-sm text-muted-foreground">{pending.length} pending · {inventory.length - pending.length} configured</span></div><div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{pending.map((entry) => <div key={entry.key} className="flex min-w-0 items-center justify-between gap-2 border-b py-3 text-sm"><code className="break-all">{entry.key}</code><span className="shrink-0 text-muted-foreground">Pending</span></div>)}</div>{pending.length === 0 && <p className="text-sm text-muted-foreground">No endpoints are marked pending. Configured paths still require functional verification.</p>}</section>
      </main>
    </div>
  );
}