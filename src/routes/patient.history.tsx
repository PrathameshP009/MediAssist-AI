import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { patientService } from "@/services/patient.service";
import { RecordList } from "@/components/app/RecordList";

export const Route = createFileRoute("/patient/history")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Medical History \u2014 MediAssist AI"}, {"name": "description", "content": "Medical History for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Medical History \u2014 MediAssist AI"}, {"property": "og:description", "content": "Medical History for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: History,
});

function History() {
  const profile = useQuery({ queryKey: ["profile"], queryFn: patientService.profile, retry: noRetryOnPending });
  const history = useQuery({ queryKey: ["history"], queryFn: patientService.history, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="Medical History" description="Conditions, allergies, medications and previous consultations." />
      <Panel title="Health summary" className="mb-5">
        <QueryView query={profile} isEmpty={() => false}>
          {(p) => (
            <div className="grid gap-5 md:grid-cols-3">
              {([["Conditions", p.medical_history], ["Allergies", p.allergies], ["Current medications", p.medications]] as const).map(([t, l]) => (
                <div key={t}><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t}</p>
                  {l?.length ? <ul className="mt-2 space-y-1 text-sm">{l.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">None recorded</p>}
                </div>
              ))}
            </div>
          )}
        </QueryView>
      </Panel>
      <Panel title="Previous consultations">
        <QueryView query={history} empty={<EmptyState icon={<ClipboardList className="h-5 w-5" />} title="No consultations yet" />}>
          {(rows) => <RecordList rows={rows} />}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
