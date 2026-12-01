import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Activity, CalendarClock, ShieldAlert, Stethoscope, UserRound, Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, ErrorState, PageHeader, Panel, PendingNotice, StatCard, noRetryOnPending } from "@/components/app/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/auth-context";
import { PendingDoctors, usePendingDoctors } from "@/components/app/PendingDoctors";
import { adminService, statFor } from "@/services/admin.service";
import { isPending } from "@/services/api";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Admin Overview \u2014 MediAssist AI"}, {"name": "description", "content": "Admin Overview for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Admin Overview \u2014 MediAssist AI"}, {"property": "og:description", "content": "Admin Overview for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminDashboard,
});

const CARDS = [
  { label: "Total users", icon: <Users className="h-4 w-4" /> },
  { label: "Patients", icon: <UserRound className="h-4 w-4" /> },
  { label: "Doctors", icon: <Stethoscope className="h-4 w-4" /> },
  { label: "Appointments", icon: <CalendarClock className="h-4 w-4" /> },
  { label: "Pending verification", icon: <ShieldAlert className="h-4 w-4" /> },
];

function AdminDashboard() {
  const { preview } = useAuth();
  // Loaded fresh every time the dashboard opens; not requested in interface preview (no token).
  const q = useQuery({ queryKey: ["admin-stats"], queryFn: adminService.stats, retry: noRetryOnPending, enabled: !preview, refetchOnMount: "always" });
  const pending = usePendingDoctors();
  const stats = q.data ?? {};
  const used = new Set<string>();
  const cards = CARDS.map((c) => {
    const field = statFor(stats, c.label);
    if (field) used.add(field);
    // The pending list itself is the live source for its own count.
    const value = c.label === "Pending verification" && pending.data ? pending.data.length : field ? stats[field] : undefined;
    return { ...c, value };
  });
  const others = Object.entries(stats).filter(([k]) => !used.has(k));
  return (
    <PageBody>
      <PageHeader title="Platform overview" description="Users, doctors and appointments across MediAssist AI." />
      {q.isError && (
        <div className="mb-5">
          {isPending(q.error) ? <PendingNotice feature={q.error.feature} /> : <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" aria-busy={q.isLoading}>
        {cards.map((c) => (
          <StatCard
            key={c.label} label={c.label} icon={c.icon}
            value={q.isLoading && c.value === undefined ? <Skeleton className="h-8 w-16" /> : c.value === undefined ? "—" : String(c.value)}
          />
        ))}
      </div>
      {others.length > 0 && (
        <Panel title="Other figures from your server" className="mt-6">
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            {others.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="truncate text-xs text-muted-foreground">{k.replace(/_/g, " ")}</dt>
                <dd className="font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}
      <Panel title="Pending doctor approvals" className="mt-6"><PendingDoctors /></Panel>
      <Panel title="Platform activity" className="mt-6">
        <EmptyState icon={<Activity className="h-5 w-5" />} title="Activity feed not available" text="Your backend has no activity feed route yet, so no activity is shown here." />
      </Panel>
    </PageBody>
  );
}
