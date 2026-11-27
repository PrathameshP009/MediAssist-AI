import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { RecordList } from "@/components/app/RecordList";
import { patientService } from "@/services/patient.service";

export const Route = createFileRoute("/doctor/patients")({
  head: () => ({ meta: [{ title: "Patients — MediAssist AI" }] }),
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
