import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/app/shared-pages";

export const Route = createFileRoute("/patient/profile")({
  head: () => ({ meta: [{ title: "Profile — MediAssist AI" }] }),
  component: () => <ProfilePage medical={true} />,
});
