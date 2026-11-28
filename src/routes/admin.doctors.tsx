import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { adminService } from "@/services/admin.service";
import { apiErrorMessage } from "@/services/api";

export const Route = createFileRoute("/admin/doctors")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Doctors \u2014 MediAssist AI"}, {"name": "description", "content": "Doctors for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Doctors \u2014 MediAssist AI"}, {"property": "og:description", "content": "Doctors for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminDoctors,
});

function AdminDoctors() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-doctors"], queryFn: adminService.doctors, retry: noRetryOnPending });
  const verify = useMutation({
    mutationFn: (v: { id: string; approve: boolean }) => adminService.verifyDoctor(v.id, v.approve),
    onSuccess: () => { toast.success("Doctor updated"); void qc.invalidateQueries({ queryKey: ["admin-doctors"] }); },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <PageBody>
      <PageHeader title="Doctor management" description="Verify new doctors before they can accept appointments." />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<Stethoscope className="h-5 w-5" />} title="No doctors registered" />}>
          {(docs) => (
            <ul className="divide-y">
              {docs.map((d) => (
                <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="min-w-0"><p className="truncate font-medium">{d.name}</p><p className="truncate text-xs text-muted-foreground">{d.specialization}</p></div>
                  {d.verified ? <span className="flex items-center gap-1 text-xs text-primary"><BadgeCheck className="h-4 w-4" />Verified</span> : (
                    <div className="flex gap-2">
                      <Button size="sm" disabled={verify.isPending} onClick={() => verify.mutate({ id: d.id, approve: true })}>Approve</Button>
                      <Button size="sm" variant="outline" disabled={verify.isPending} onClick={() => verify.mutate({ id: d.id, approve: false })}>Decline</Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
