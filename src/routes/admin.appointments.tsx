import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { AppointmentRows } from "@/components/app/shared-pages";
import { adminService } from "@/services/admin.service";

export const Route = createFileRoute("/admin/appointments")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Appointments overview \u2014 MediAssist AI"}, {"name": "description", "content": "Appointments overview for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Appointments overview \u2014 MediAssist AI"}, {"property": "og:description", "content": "Appointments overview for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminAppointments,
});

function AdminAppointments() {
  const q = useQuery({ queryKey: ["admin-appointments"], queryFn: adminService.appointments, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="Appointment overview" />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<CalendarClock className="h-5 w-5" />} title="No appointments" />}>
          {(items) => <AppointmentRows items={items} who="doctor" />}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
