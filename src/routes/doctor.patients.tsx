import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { RecordList } from "@/components/app/RecordList";
import { patientService } from "@/services/patient.service";

export const Route = createFileRoute("/doctor/patients")({
  head: () => ({ meta: [{"title": "Doctor \u00b7 Patients \u2014 MediAssist AI"}, {"name": "description", "content": "Patients for the doctor workspace in MediAssist AI."}, {"property": "og:title", "content": "Doctor \u00b7 Patients \u2014 MediAssist AI"}, {"property": "og:description", "content": "Patients for the doctor workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Page,
});

function Page() {
  const q = useQuery({ queryKey: ["doctor", "patients"], queryFn: patientService.doctorPatients, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="Patients" description="Authorized patients you are treating." />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<Users className="h-5 w-5" />} title="No patients yet" />}>
          {(rows) => <RecordList rows={rows} />}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
