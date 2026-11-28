import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/app/shared-pages";

export const Route = createFileRoute("/doctor/profile")({
  head: () => ({ meta: [{"title": "Doctor \u00b7 Profile \u2014 MediAssist AI"}, {"name": "description", "content": "Profile for the doctor workspace in MediAssist AI."}, {"property": "og:title", "content": "Doctor \u00b7 Profile \u2014 MediAssist AI"}, {"property": "og:description", "content": "Profile for the doctor workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: () => <ProfilePage medical={false} />,
});
