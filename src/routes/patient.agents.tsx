import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bot, Route as RouteIcon, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, QueryView, noRetryOnPending } from "@/components/app/states";
import { agentService } from "@/services/agent.service";

export const Route = createFileRoute("/patient/agents")({
  head: () => ({ meta: [{"title": "Patient \u00b7 AI Agent Center \u2014 MediAssist AI"}, {"name": "description", "content": "AI Agent Center for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 AI Agent Center \u2014 MediAssist AI"}, {"property": "og:description", "content": "AI Agent Center for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Agents,
});

function Agents() {
  const q = useQuery({ queryKey: ["agents"], queryFn: agentService.list, retry: noRetryOnPending });
  return (
    <PageBody>
      <PageHeader title="AI Agent Center" description="MediAssist AI runs five specialised agents on your backend." />
      <Panel className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="rounded-lg bg-secondary p-3 text-secondary-foreground"><RouteIcon className="h-5 w-5" /></div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Automatic routing is active</p>
            <p className="text-sm text-muted-foreground">Every message to the assistant is routed by the backend to the most suitable agent. The agent that answered is shown on each reply when the backend reports it.</p>
          </div>
          <Button asChild><Link to="/patient/chat"><MessagesSquare className="mr-2 h-4 w-4" />Open assistant</Link></Button>
        </div>
      </Panel>
      <QueryView query={q} empty={<EmptyState icon={<Bot className="h-5 w-5" />} title="No agents reported" />}>
        {(agents) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a) => (
              <Panel key={a.id}>
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-accent p-2.5 text-primary"><Bot className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{a.name}</p>
                    {a.available !== undefined && <p className="text-xs text-muted-foreground">{a.available ? "Available" : "Unavailable"}</p>}
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{a.description}</p>
                {a.responsibilities.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{a.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>}
                <Button variant="outline" size="sm" className="mt-4 w-full" asChild><Link to="/patient/chat">Start chat</Link></Button>
              </Panel>
            ))}
          </div>
        )}
      </QueryView>
    </PageBody>
  );
}
