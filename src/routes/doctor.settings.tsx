import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/app/shared-pages";

export const Route = createFileRoute("/doctor/settings")({
  head: () => ({ meta: [{"title": "Doctor \u00b7 Settings \u2014 MediAssist AI"}, {"name": "description", "content": "Settings for the doctor workspace in MediAssist AI."}, {"property": "og:title", "content": "Doctor \u00b7 Settings \u2014 MediAssist AI"}, {"property": "og:description", "content": "Settings for the doctor workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: SettingsPage,
});
