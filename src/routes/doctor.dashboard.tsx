import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, CalendarClock, ClipboardCheck, Hourglass, Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, StatCard, noRetryOnPending } from "@/components/app/states";
import { AppointmentRows } from "@/components/app/shared-pages";
import { useAuth } from "@/contexts/auth-context";
import { appointmentService } from "@/services/appointment.service";
import { patientService } from "@/services/patient.service";

export const Route = createFileRoute("/doctor/dashboard")({
  head: () => ({ meta: [{"title": "Doctor \u00b7 Doctor Overview \u2014 MediAssist AI"}, {"name": "description", "content": "Doctor Overview for the doctor workspace in MediAssist AI."}, {"property": "og:title", "content": "Doctor \u00b7 Doctor Overview \u2014 MediAssist AI"}, {"property": "og:description", "content": "Doctor Overview for the doctor workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: DoctorDashboard,
});

function DoctorDashboard() {
  const { user } = useAuth();
  const appts = useQuery({ queryKey: ["appointments", "mine"], queryFn: appointmentService.mine, retry: noRetryOnPending });
  const stats = useQuery({ queryKey: ["doctor-stats"], queryFn: patientService.doctorStats, retry: noRetryOnPending });
  const all = appts.data ?? [];
  const todayStr = new Date().toDateString();
  const today = all.filter((a) => new Date(a.scheduled_at).toDateString() === todayStr && a.status === "CONFIRMED");
  const has = !!appts.data;
  return (
    <PageBody>
      <PageHeader title={`Welcome, ${user?.name ?? "Doctor"}`} description="Your schedule and requests at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Today" value={has ? today.length : "—"} icon={<CalendarCheck className="h-4 w-4" />} />
        <StatCard label="Upcoming" value={has ? all.filter((a) => a.status === "CONFIRMED" && new Date(a.scheduled_at) > new Date()).length : "—"} icon={<CalendarClock className="h-4 w-4" />} />
        <StatCard label="Pending requests" value={has ? all.filter((a) => a.status === "PENDING").length : "—"} icon={<Hourglass className="h-4 w-4" />} />
        <StatCard label="Completed" value={has ? all.filter((a) => a.status === "COMPLETED").length : "—"} icon={<ClipboardCheck className="h-4 w-4" />} />
        <StatCard label="Total patients" value={stats.data ? String(stats.data["total_patients"] ?? "—") : "—"} icon={<Users className="h-4 w-4" />} />
      </div>
      <Panel title="Today's appointments" className="mt-6" action={<Link to="/doctor/appointments" className="text-xs text-primary hover:underline">Manage</Link>}>
        <QueryView query={appts} empty={<EmptyState title="No appointments" />}>
          {() => today.length ? <AppointmentRows items={today} who="patient" /> : <EmptyState title="Nothing scheduled today" />}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
