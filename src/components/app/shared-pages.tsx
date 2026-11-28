import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBody } from "./AppLayout";
import { PageHeader, Panel, PendingNotice, ErrorState, noRetryOnPending } from "./states";
import { ThemeToggle } from "./ThemeToggle";
import { StatusBadge } from "./StatusBadge";
import { useAuth } from "@/contexts/auth-context";
import { patientService } from "@/services/patient.service";
import { API_BASE_URL, apiErrorMessage, isPending } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import { fmtDateTime } from "@/utils/format";
import type { Appointment, PatientProfile } from "@/types";

const listToText = (l?: string[]) => (l ?? []).join("\n");
const textToList = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);

export function ProfilePage({ medical }: { medical: boolean }) {
  const { user } = useAuth();
  const q = useQuery({ queryKey: ["profile"], queryFn: patientService.profile, retry: noRetryOnPending });
  const [p, setP] = useState<PatientProfile>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (q.data) setP(q.data); }, [q.data]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try { await patientService.updateProfile(p); toast.success("Profile updated"); }
    catch (err) { toast.error(apiErrorMessage(err)); }
    finally { setSaving(false); }
  };
  const txt = (k: "name" | "email" | "phone" | "date_of_birth" | "emergency_contact", label: string, type = "text") => (
    <div className="space-y-1.5"><Label htmlFor={k}>{label}</Label><Input id={k} type={type} value={p[k] ?? ""} onChange={(e) => setP({ ...p, [k]: e.target.value })} /></div>
  );
  const lst = (k: "medical_history" | "allergies" | "medications", label: string) => (
    <div className="space-y-1.5"><Label htmlFor={k}>{label}</Label><Textarea id={k} rows={3} placeholder="One per line" value={listToText(p[k])} onChange={(e) => setP({ ...p, [k]: textToList(e.target.value) })} /></div>
  );

  return (
    <PageBody>
      <PageHeader title="Profile" description={`Your account details${user?.email ? ` · ${user.email}` : ""}`} />
      {q.isPending ? <Skeleton className="h-72 w-full" /> : q.isError && !isPending(q.error) ? <ErrorState error={q.error} onRetry={() => q.refetch()} /> : (
        <form onSubmit={save} className="space-y-5">
          {q.isError && <PendingNotice feature="Profile" />}
          <Panel title="Personal information">
            <div className="grid gap-4 sm:grid-cols-2">
              {txt("name", "Full name")}{txt("email", "Email", "email")}{txt("phone", "Phone", "tel")}
              {medical && txt("date_of_birth", "Date of birth", "date")}
              {medical && txt("emergency_contact", "Emergency contact")}
            </div>
          </Panel>
          {medical && (
            <Panel title="Health information">
              <div className="grid gap-4 md:grid-cols-3">{lst("medical_history", "Medical history")}{lst("allergies", "Allergies")}{lst("medications", "Current medications")}</div>
            </Panel>
          )}
          <Button type="submit" disabled={saving || q.isError}>Save changes</Button>
        </form>
      )}
    </PageBody>
  );
}

export function SettingsPage() {
  const configured = Object.entries(ENDPOINTS).filter(([k]) => k !== "loginFormat");
  return (
    <PageBody>
      <PageHeader title="Settings" />
      <div className="space-y-5">
        <Panel title="Appearance">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Light / dark mode</p><ThemeToggle /></div>
        </Panel>
        <Panel title="Backend connection">
          <Button asChild variant="outline" size="sm" className="mb-4"><Link to="/diagnostics">Backend diagnostics</Link></Button>
          <p className="text-sm text-muted-foreground">API base URL: <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">{API_BASE_URL}</code></p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {configured.map(([group, eps]) => (
              <div key={group} className="rounded-lg border p-3 text-xs">
                <p className="mb-1.5 font-medium capitalize text-foreground">{group}</p>
                {Object.entries(eps as Record<string, string | null>).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 py-0.5">
                    <span className="text-muted-foreground">{k}</span>
                    <span className={v ? "font-mono text-success-foreground" : "text-muted-foreground"}>{v ?? "pending"}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </PageBody>
  );
}

export function AppointmentRows({ items, who, actions }: { items: Appointment[]; who: "doctor" | "patient"; actions?: (a: Appointment) => React.ReactNode }) {
  return (
    <ul className="divide-y">
      {items.map((a) => (
        <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 sm:flex">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-foreground">{(who === "doctor" ? a.doctor_name : a.patient_name) ?? "—"}</p>
            <p className="truncate text-xs text-muted-foreground">{fmtDateTime(a.scheduled_at)}{a.reason ? ` · ${a.reason}` : ""}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2"><StatusBadge status={a.status} />{actions?.(a)}</div>
        </li>
      ))}
    </ul>
  );
}
