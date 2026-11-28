import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, ListSkeleton, noRetryOnPending } from "@/components/app/states";
import { doctorService } from "@/services/doctor.service";
import { appointmentService } from "@/services/appointment.service";
import { apiErrorMessage } from "@/services/api";
import { fmtTime } from "@/utils/format";
import type { Doctor } from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/patient/doctors")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Find Doctors \u2014 MediAssist AI"}, {"name": "description", "content": "Find Doctors for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Find Doctors \u2014 MediAssist AI"}, {"property": "og:description", "content": "Find Doctors for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Doctors,
});

function Doctors() {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Doctor | null>(null);
  const list = useQuery({ queryKey: ["doctors"], queryFn: () => doctorService.list(), retry: noRetryOnPending });
  const filter = (d: Doctor) => `${d.name} ${d.specialization}`.toLowerCase().includes(q.toLowerCase());
  return (
    <PageBody>
      <PageHeader title="Find Doctors" description="Search by name or specialisation, then request an appointment." />
      <div className="relative mb-5 max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="e.g. Cardiology or Dr. Rao" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <QueryView query={list} empty={<Panel><EmptyState icon={<Stethoscope className="h-5 w-5" />} title="No doctors available" /></Panel>}>
        {(docs) => {
          const shown = docs.filter(filter);
          return shown.length === 0 ? <Panel><EmptyState title="No matching doctors" /></Panel> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((d) => (
                <Panel key={d.id}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-primary">{d.name.replace(/^Dr\.?\s*/i, "").charAt(0)}</div>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate font-semibold">{d.name}{d.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />}</p>
                      <p className="truncate text-sm text-muted-foreground">{d.specialization}</p>
                    </div>
                  </div>
                  {d.bio && <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{d.bio}</p>}
                  {d.experience_years !== undefined && <p className="mt-2 text-xs text-muted-foreground">{d.experience_years} years experience</p>}
                  <Button className="mt-4 w-full" onClick={() => setSelected(d)}>Book appointment</Button>
                </Panel>
              ))}
            </div>
          );
        }}
      </QueryView>
      {selected && <BookingDialog doctor={selected} onClose={() => setSelected(null)} />}
    </PageBody>
  );
}

function BookingDialog({ doctor, onClose }: { doctor: Doctor; onClose: () => void }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>();
  const [slot, setSlot] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const day = date ? date.toISOString().slice(0, 10) : "";
  const slots = useQuery({ queryKey: ["slots", doctor.id, day], queryFn: () => doctorService.slots(doctor.id, day), enabled: !!date, retry: noRetryOnPending });
  const book = useMutation({
    mutationFn: appointmentService.book,
    onSuccess: () => {
      toast.success("Appointment requested", { description: "You'll see the status change once the doctor responds." });
      void qc.invalidateQueries({ queryKey: ["appointments"] });
      onClose();
      void navigate({ to: "/patient/appointments" });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  const today = new Date(); today.setHours(0, 0, 0, 0);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>Book with {doctor.name}</DialogTitle><DialogDescription>{doctor.specialization}</DialogDescription></DialogHeader>
        <div className="space-y-4">
          <div><Label>1. Choose a date</Label>
            <Calendar mode="single" selected={date} onSelect={(d) => { setDate(d); setSlot(null); }} disabled={(d) => d < today} className="mt-2 rounded-lg border" />
          </div>
          {date && (
            <div><Label>2. Choose a time</Label>
              <div className="mt-2">
                <QueryView query={slots} skeleton={<ListSkeleton rows={1} />} empty={<p className="text-sm text-muted-foreground">No available times on this date.</p>}>
                  {(list) => (
                    <div className="flex flex-wrap gap-2">
                      {list.map((s) => (
                        <button key={s.start} disabled={!s.available} onClick={() => setSlot(s.start)}
                          className={cn("rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40", slot === s.start ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>
                          {fmtTime(s.start)}
                        </button>
                      ))}
                    </div>
                  )}
                </QueryView>
              </div>
            </div>
          )}
          <div className="space-y-1.5"><Label htmlFor="reason">3. Reason for visit</Label>
            <Textarea id="reason" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Briefly describe why you'd like to see the doctor" />
          </div>
          <Button className="w-full" disabled={!slot || reason.trim().length < 3 || book.isPending}
            onClick={() => slot && book.mutate({ doctor_id: doctor.id, scheduled_at: slot, reason: reason.trim() })}>
            Confirm appointment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
