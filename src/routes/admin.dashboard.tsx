import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Activity, CalendarClock, ShieldAlert, Stethoscope, UserRound, Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, ErrorState, PageHeader, Panel, PendingNotice, StatCard, noRetryOnPending } from "@/components/app/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/auth-context";
import { PendingDoctors, usePendingDoctors } from "@/components/app/PendingDoctors";
import { adminService, STAT_FIELDS } from "@/services/admin.service";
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
] as const;

function AdminDashboard() {
  const { preview } = useAuth();
  // Loaded fresh every time the dashboard opens; not requested in interface preview (no token).
  const q = useQuery({ queryKey: ["admin-stats"], queryFn: adminService.stats, retry: noRetryOnPending, enabled: !preview, refetchOnMount: "always" });
  const pending = usePendingDoctors();
  const cards = CARDS.map((c) => {
    const field = STAT_FIELDS[c.label];
    let value = field ? q.data?.[field] : undefined;
    // If the statistics call fails, the pending list still gives its own count.
    if (value === undefined && c.label === "Pending verification") value = pending.data?.length;
    return { ...c, value, hint: field ? undefined : "Not provided by your server yet" };
  });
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
            key={c.label} label={c.label} icon={c.icon} hint={c.hint}
            value={q.isLoading && !c.hint && c.value === undefined ? <Skeleton className="h-8 w-16" /> : c.value === undefined ? "—" : String(c.value)}
          />
        ))}
      </div>
      <Panel title="Pending doctor approvals" className="mt-6"><PendingDoctors /></Panel>
      <Panel title="Platform activity" className="mt-6">
        <EmptyState icon={<Activity className="h-5 w-5" />} title="Activity feed not available" text="Your backend has no activity feed route yet, so no activity is shown here." />
      </Panel>
    </PageBody>
  );
}
