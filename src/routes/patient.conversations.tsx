import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { History, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel } from "@/components/app/states";
import { useAuth } from "@/contexts/auth-context";
import { useThreads } from "@/hooks/use-threads";
import { ENDPOINTS } from "@/services/endpoints";
import { fmtDateTime } from "@/utils/format";

export const Route = createFileRoute("/patient/conversations")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Chat History \u2014 MediAssist AI"}, {"name": "description", "content": "Chat History for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Chat History \u2014 MediAssist AI"}, {"property": "og:description", "content": "Chat History for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Conversations,
});

function Conversations() {
  const { user } = useAuth();
  const { threads } = useThreads(user?.id ?? "anon");
  const [q, setQ] = useState("");
  const shown = threads.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <PageBody>
      <PageHeader title="Chat History" description={ENDPOINTS.chat.threads ? "All your conversations." : "Conversations started on this device. Server-side history appears once a history endpoint is configured."} />
      <div className="relative mb-4 max-w-md"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Panel>
        {shown.length === 0 ? <EmptyState icon={<History className="h-5 w-5" />} title="No conversations" /> : (
          <ul className="divide-y">
            {shown.map((t) => (
              <li key={t.id}>
                <Link to="/patient/chat" search={{ thread: t.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 hover:text-primary">
                  <span className="min-w-0"><span className="block truncate font-medium">{t.title}</span><span className="text-xs text-muted-foreground">{t.messages.length} messages</span></span>
                  <span className="text-xs text-muted-foreground">{fmtDateTime(t.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PageBody>
  );
}
