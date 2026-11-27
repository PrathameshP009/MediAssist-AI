import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { RecordList } from "@/components/app/RecordList";
import { patientService } from "@/services/patient.service";

export const Route = createFileRoute("/doctor/consultations")({
  head: () => ({ meta: [{ title: "Consultations — MediAssist AI" }] }),
  component: Page,
});

function Page() {
  const q = useQuery({ queryKey: ["doctor", "consultations"], queryFn: patientService.consultations, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="Consultations" description="Your consultation history." />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<ClipboardCheck className="h-5 w-5" />} title="No consultations yet" />}>
          {(rows) => <RecordList rows={rows} />}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
