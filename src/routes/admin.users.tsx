import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { adminService } from "@/services/admin.service";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{"title": "Admin \u00b7 Users \u2014 MediAssist AI"}, {"name": "description", "content": "Users for the admin workspace in MediAssist AI."}, {"property": "og:title", "content": "Admin \u00b7 Users \u2014 MediAssist AI"}, {"property": "og:description", "content": "Users for the admin workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: AdminUsers,
});

function AdminUsers() {
  const q = useQuery({ queryKey: ["admin-users"], queryFn: adminService.users, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="User management" />
      <Panel>
        <QueryView query={q} empty={<EmptyState icon={<Users className="h-5 w-5" />} title="No users" />}>
          {(users) => (
            <ul className="divide-y">
              {users.map((u) => (
                <li key={u.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="min-w-0"><p className="truncate font-medium">{u.name}</p><p className="truncate text-xs text-muted-foreground">{u.email}</p></div>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs capitalize text-accent-foreground">{u.role.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </Panel>
    </PageBody>
  );
}
