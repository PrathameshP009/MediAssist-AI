import { createFileRoute } from "@tanstack/react-router";
import { PageBody } from "@/components/app/AppLayout";
import { PendingDoctors } from "@/components/app/PendingDoctors";
import { PageHeader, Panel } from "@/components/app/states";

export const Route = createFileRoute("/admin/doctors")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Doctors \u2014 MediAssist AI"}, {"name": "description", "content": "Doctors for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Doctors \u2014 MediAssist AI"}, {"property": "og:description", "content": "Doctors for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminDoctors,
});

function AdminDoctors() {
  return (
    <PageBody>
      <PageHeader title="Doctor management" description="Verify new doctors before they can accept appointments." />
      <Panel title="Pending doctor approvals"><PendingDoctors /></Panel>
    </PageBody>
  );
}
