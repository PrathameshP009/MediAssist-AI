import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, ShieldAlert, Stethoscope, UserRound, Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { PageHeader, Panel, PendingNotice, StatCard, noRetryOnPending } from "@/components/app/states";
import { PendingDoctors, usePendingDoctors } from "@/components/app/PendingDoctors";
import { adminService } from "@/services/admin.service";
import { isPending } from "@/services/api";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Admin Overview \u2014 MediAssist AI"}, {"name": "description", "content": "Admin Overview for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Admin Overview \u2014 MediAssist AI"}, {"property": "og:description", "content": "Admin Overview for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const q = useQuery({ queryKey: ["admin-stats"], queryFn: adminService.stats, retry: noRetryOnPending });
  const pending = usePendingDoctors();
  const v = (k: string) => (q.data ? String(q.data[k] ?? "—") : "—");
  return (
    <PageBody>
      <PageHeader title="Platform overview" description="Users, doctors and appointments across MediAssist AI." />
      {q.isError && isPending(q.error) && <div className="mb-5"><PendingNotice feature={q.error.feature} /></div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total users" value={v("total_users")} icon={<Users className="h-4 w-4" />} />
        <StatCard label="Patients" value={v("patients")} icon={<UserRound className="h-4 w-4" />} />
        <StatCard label="Doctors" value={v("doctors")} icon={<Stethoscope className="h-4 w-4" />} />
        <StatCard label="Appointments" value={v("appointments")} icon={<CalendarClock className="h-4 w-4" />} />
        <StatCard label="Pending verification" value={pending.data ? String(pending.data.length) : v("pending_verification")} icon={<ShieldAlert className="h-4 w-4" />} />
      </div>
      <Panel title="Pending doctor approvals" className="mt-6"><PendingDoctors /></Panel>
      <Panel title="Platform activity" className="mt-6"><PendingNotice feature="Platform activity feed" compact /></Panel>
    </PageBody>
  );
}
