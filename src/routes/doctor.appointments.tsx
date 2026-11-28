import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, PendingNotice, QueryView, noRetryOnPending } from "@/components/app/states";
import { AppointmentRows } from "@/components/app/shared-pages";
import { appointmentService } from "@/services/appointment.service";
import { apiErrorMessage } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import type { AppointmentStatus } from "@/types";

export const Route = createFileRoute("/doctor/appointments")({
  head: () => ({ meta: [{"title": "Doctor \u00b7 Appointments \u2014 MediAssist AI"}, {"name": "description", "content": "Appointments for the doctor workspace in MediAssist AI."}, {"property": "og:title", "content": "Doctor \u00b7 Appointments \u2014 MediAssist AI"}, {"property": "og:description", "content": "Appointments for the doctor workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: DoctorAppointments,
});

const TABS: Array<[string, AppointmentStatus[]]> = [
  ["Requests", ["PENDING"]], ["Confirmed", ["CONFIRMED"]], ["Past", ["COMPLETED", "REJECTED", "CANCELLED"]],
];

function DoctorAppointments() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["appointments", "mine"], queryFn: appointmentService.mine, retry: noRetryOnPending });
  const respond = useMutation({
    mutationFn: (v: { id: string; action: "accept" | "reject" }) => appointmentService.respond(v.id, v.action),
    onSuccess: (_d, v) => { toast.success(v.action === "accept" ? "Appointment confirmed" : "Appointment rejected"); void qc.invalidateQueries({ queryKey: ["appointments"] }); },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <PageBody>
      <PageHeader title="Appointments" description="Review requests and manage your schedule." />
      <Tabs defaultValue="Requests">
        <TabsList>{TABS.map(([t]) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsList>
        {TABS.map(([t, statuses]) => (
          <TabsContent key={t} value={t}>
            <Panel>
              <QueryView query={q} empty={<EmptyState title="No appointments" />}>
                {(all) => {
                  const items = all.filter((a) => statuses.includes(a.status));
                  return items.length === 0 ? <EmptyState title={`No ${t.toLowerCase()}`} /> : (
                    <AppointmentRows items={items} who="patient" actions={(a) => a.status === "PENDING" && (
                      <>
                        <Button size="icon" variant="outline" className="h-8 w-8" aria-label="Accept" disabled={respond.isPending} onClick={() => respond.mutate({ id: a.id, action: "accept" })}><Check className="h-4 w-4" /></Button>
                        <Button size="icon" variant="outline" className="h-8 w-8" aria-label="Reject" disabled={respond.isPending} onClick={() => respond.mutate({ id: a.id, action: "reject" })}><X className="h-4 w-4" /></Button>
                      </>
                    )} />
                  );
                }}
              </QueryView>
            </Panel>
          </TabsContent>
        ))}
      </Tabs>
      <Panel title="Availability" className="mt-6">
        {ENDPOINTS.doctors.availability
          ? <p className="text-sm text-muted-foreground">Availability editing is connected. Define the slot payload in doctor.service.ts to match your backend.</p>
          : <PendingNotice feature="Availability management" compact />}
      </Panel>
    </PageBody>
  );
}
