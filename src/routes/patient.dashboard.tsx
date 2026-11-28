import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarClock, MessagesSquare, Stethoscope, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, StatCard, noRetryOnPending } from "@/components/app/states";
import { AppointmentRows } from "@/components/app/shared-pages";
import { useAuth } from "@/contexts/auth-context";
import { appointmentService } from "@/services/appointment.service";
import { patientService } from "@/services/patient.service";
import { fmtDate, DISCLAIMER } from "@/utils/format";
import type { ChatThread } from "@/types";

export const Route = createFileRoute("/patient/dashboard")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Overview \u2014 MediAssist AI"}, {"name": "description", "content": "Overview for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Overview \u2014 MediAssist AI"}, {"property": "og:description", "content": "Overview for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: PatientDashboard,
});

function PatientDashboard() {
  const { user } = useAuth();
  const appts = useQuery({ queryKey: ["appointments", "mine"], queryFn: appointmentService.mine, retry: noRetryOnPending });
  const stats = useQuery({ queryKey: ["patient-stats"], queryFn: patientService.stats, retry: noRetryOnPending });
  const [threads, setThreads] = useState<ChatThread[]>([]);
  useEffect(() => {
    try { setThreads(JSON.parse(localStorage.getItem(`mediassist.threads.${user?.id}`) ?? "[]") as ChatThread[]); } catch { setThreads([]); }
  }, [user?.id]);
  const upcoming = (appts.data ?? []).filter((a) => a.status === "CONFIRMED" || a.status === "PENDING");
  const stat = (k: string) => (stats.data ? String(stats.data[k] ?? "—") : "—");
  const hour = new Date().getHours();

  return (
    <PageBody>
      <PageHeader
        title={`Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, ${user?.name.split(" ")[0] ?? ""}`}
        description="Here's an overview of your care."
        actions={<Button asChild><Link to="/patient/chat"><MessagesSquare className="mr-2 h-4 w-4" />Ask MediAssist AI</Link></Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming appointments" value={appts.data ? upcoming.length : "—"} icon={<CalendarClock className="h-4 w-4" />} />
        <StatCard label="Total consultations" value={stat("total_consultations")} icon={<Stethoscope className="h-4 w-4" />} hint={stats.isError ? "Statistics endpoint pending" : undefined} />
        <StatCard label="Conversations" value={threads.length} icon={<MessagesSquare className="h-4 w-4" />} hint="On this device" />
        <StatCard label="Medical reports" value={stat("reports")} icon={<FileText className="h-4 w-4" />} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        <Panel title="Upcoming appointments" className="lg:col-span-3" action={<Link to="/patient/appointments" className="text-xs text-primary hover:underline">View all</Link>}>
          <QueryView query={appts} empty={<EmptyState icon={<CalendarClock className="h-5 w-5" />} title="No appointments" action={<Button size="sm" variant="outline" asChild><Link to="/patient/doctors">Find a doctor</Link></Button>} />}>
            {() => upcoming.length ? <AppointmentRows items={upcoming.slice(0, 5)} who="doctor" /> : <EmptyState title="No upcoming appointments" />}
          </QueryView>
        </Panel>
        <Panel title="Recent conversations" className="lg:col-span-2">
          {threads.length === 0 ? (
            <EmptyState icon={<MessagesSquare className="h-5 w-5" />} title="No conversations yet" text="Start a chat to ask about symptoms, reports or medication." />
          ) : (
            <ul className="space-y-1">
              {threads.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link to="/patient/chat" search={{ thread: t.id }} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted">
                    <span className="min-w-0 flex-1 truncate text-sm">{t.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{fmtDate(t.updatedAt)}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <p className="mt-8 text-xs text-muted-foreground">{DISCLAIMER}</p>
    </PageBody>
  );
}
