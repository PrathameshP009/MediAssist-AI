import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { AppointmentRows } from "@/components/app/shared-pages";
import { appointmentService } from "@/services/appointment.service";
import { apiErrorMessage } from "@/services/api";

export const Route = createFileRoute("/patient/appointments")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Appointments \u2014 MediAssist AI"}, {"name": "description", "content": "Appointments for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Appointments \u2014 MediAssist AI"}, {"property": "og:description", "content": "Appointments for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Appointments,
});

function Appointments() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["appointments", "mine"], queryFn: appointmentService.mine, retry: noRetryOnPending });
  const cancel = useMutation({
    mutationFn: appointmentService.cancel,
    onSuccess: () => { toast.success("Appointment cancelled"); void qc.invalidateQueries({ queryKey: ["appointments"] }); },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <PageBody>
      <PageHeader title="Appointments" description="Track the status of your appointment requests." actions={<Button asChild><Link to="/patient/doctors">Book appointment</Link></Button>} />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<CalendarClock className="h-5 w-5" />} title="No appointments yet" text="Find a doctor to request your first appointment." />}>
          {(items) => (
            <AppointmentRows items={items} who="doctor" actions={(a) => (a.status === "PENDING" || a.status === "CONFIRMED") && (
              <Button size="sm" variant="ghost" disabled={cancel.isPending} onClick={() => cancel.mutate(a.id)}>Cancel</Button>
            )} />
          )}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
