import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/app/shared-pages";

export const Route = createFileRoute("/patient/settings")({
  head: () => ({ meta: [{ title: "Settings — MediAssist AI" }] }),
  component: SettingsPage,
});
