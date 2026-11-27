import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/app/AppLayout";

export const Route = createFileRoute("/doctor")({
  ssr: false,
  component: () => <AppLayout role="DOCTOR" />,
});
