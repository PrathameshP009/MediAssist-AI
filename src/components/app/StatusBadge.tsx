import type { AppointmentStatus } from "@/types";
import { cn } from "@/lib/utils";

const STYLES: Record<AppointmentStatus, string> = {
  PENDING: "bg-warning text-warning-foreground",
  CONFIRMED: "bg-success text-success-foreground",
  REJECTED: "bg-destructive/10 text-destructive",
  COMPLETED: "bg-accent text-accent-foreground",
  CANCELLED: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", STYLES[status] ?? STYLES.PENDING)}>
      {status.toLowerCase()}
    </span>
  );
}
