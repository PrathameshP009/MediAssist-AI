import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, QueryView, noRetryOnPending } from "@/components/app/states";
import { useAuth } from "@/contexts/auth-context";
import { adminService } from "@/services/admin.service";
import { apiErrorMessage } from "@/services/api";

const KEY = ["admin-pending-doctors"];

/** Doctors awaiting approval, straight from the backend. Not requested in interface preview (no token). */
export function usePendingDoctors() {
  const { preview } = useAuth();
  return useQuery({ queryKey: KEY, queryFn: adminService.pendingDoctors, retry: noRetryOnPending, enabled: !preview });
}

export function PendingDoctors() {
  const { preview } = useAuth();
  const qc = useQueryClient();
  const q = usePendingDoctors();
  const decide = useMutation({
    mutationFn: (v: { id: string; approve: boolean }) =>
      v.approve ? adminService.approveDoctor(v.id) : adminService.rejectDoctor(v.id),
    onSuccess: (_d, v) => toast.success(v.approve ? "Doctor approved" : "Doctor rejected"),
    onError: (e) => toast.error(apiErrorMessage(e)),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: KEY });
      void qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });

  if (preview) {
    return <EmptyState icon={<Stethoscope className="h-5 w-5" />} title="Sign in as an admin" text="Pending doctors are loaded from your backend and are not shown in interface preview." />;
  }
  return (
    <QueryView query={q} empty={<EmptyState icon={<Stethoscope className="h-5 w-5" />} title="No doctors waiting for approval" />}>
      {(docs) => (
        <ul className="divide-y" aria-label="Pending doctors">
          {docs.map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{d.name || "Name not provided"}</p>
                <p className="truncate text-xs text-muted-foreground">{d.email || "Email not provided"} · ID {d.id}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ id: d.id, approve: true })}>Approve</Button>
                <Button
                  size="sm" variant="outline" disabled={decide.isPending}
                  onClick={() => { if (window.confirm(`Reject ${d.name || `doctor ${d.id}`}?`)) decide.mutate({ id: d.id, approve: false }); }}
                >
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </QueryView>
  );
}
