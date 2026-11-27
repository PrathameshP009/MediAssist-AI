import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/app/AppLayout";

export const Route = createFileRoute("/patient")({
  ssr: false,
  component: () => <AppLayout role="PATIENT" />,
});
