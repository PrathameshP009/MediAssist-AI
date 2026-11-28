import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import {
  AlertTriangle, Bot, Check, Copy, MessageSquarePlus, PanelLeft, Search, Send, Square, ThumbsDown, ThumbsUp, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { LogoMark } from "@/components/app/Logo";
import { useAuth } from "@/contexts/auth-context";
import { useThreads } from "@/hooks/use-threads";
import { chatService } from "@/services/chat.service";
import { apiErrorMessage, isPending } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import { DISCLAIMER, fmtDate, fmtTime, looksLikeEmergency } from "@/utils/format";
import type { ChatMessage, ChatThread } from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/patient/chat")({
  validateSearch: (s: Record<string, unknown>): { prompt?: string; thread?: string } => ({
    ...(typeof s["prompt"] === "string" ? { prompt: s["prompt"] } : {}),
    ...(typeof s["thread"] === "string" ? { thread: s["thread"] } : {}),
  }),
  head: () => ({ meta: [{"title": "Patient \u00b7 AI Medical Assistant \u2014 MediAssist AI"}, {"name": "description", "content": "AI Medical Assistant for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 AI Medical Assistant \u2014 MediAssist AI"}, {"property": "og:description", "content": "AI Medical Assistant for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "Explain my symptoms",
  "Help me understand a medical report",
  "Explain a medical condition",
  "Understand medication information",
  "Prepare questions for my doctor",
  "Help me find a doctor",
];

function ChatPage() {
  const { user, preview } = useAuth();
  const search = Route.useSearch();
  const { threads, save } = useThreads(user?.id ?? "anon");
  const [activeId, setActiveId] = useState<string | null>(search.thread ?? null);
  const [input, setInput] = useState(search.prompt ?? "");
  const [sending, setSending] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileList, setMobileList] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const active = threads.find((t) => t.id === activeId) ?? null;
  const messages = active?.messages ?? [];

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages.length, sending]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const upsert = (id: string, fn: (t: ChatThread) => ChatThread, title: string) =>
    save((prev) => {
      const existing = prev.find((t) => t.id === id);
      const base: ChatThread = existing ?? { id, title, updatedAt: new Date().toISOString(), messages: [] };
      return [fn(base), ...prev.filter((t) => t.id !== id)];
    });

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;
    if (message.length > 4000) { toast.error("Please keep messages under 4,000 characters."); return; }
    if (looksLikeEmergency(message)) setEmergency(true);

    const threadId = activeId ?? crypto.randomUUID();
    setActiveId(threadId);
    setInput("");
    const title = message.length > 48 ? `${message.slice(0, 48)}…` : message;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: message, createdAt: new Date().toISOString() };
    upsert(threadId, (t) => ({ ...t, updatedAt: userMsg.createdAt, messages: [...t.messages, userMsg] }), title);

    setSending(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await chatService.send({ message, thread_id: threadId }, ctrl.signal);
      const ai: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: res.reply, createdAt: new Date().toISOString(), ...(res.agent ? { agent: res.agent } : {}) };
      upsert(threadId, (t) => ({ ...t, updatedAt: ai.createdAt, messages: [...t.messages, ai] }), title);
    } catch (err) {
      if (ctrl.signal.aborted) return;
      const ai: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: apiErrorMessage(err), createdAt: new Date().toISOString(), error: true };
      upsert(threadId, (t) => ({ ...t, messages: [...t.messages, ai] }), title);
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  };

  const remove = async (id: string) => {
    if (ENDPOINTS.chat.deleteThread) {
      try { await chatService.deleteThread(id); } catch (e) { toast.error(apiErrorMessage(e)); return; }
      toast.success("Conversation deleted");
    } else {
      toast.message("Removed from this device", { description: "The backend has no delete endpoint configured, so its memory of this conversation remains." });
    }
    save((prev) => prev.filter((t) => t.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const list = (
    <ConversationList
      threads={threads.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))}
      activeId={activeId}
      query={query}
      setQuery={setQuery}
      onNew={() => { setActiveId(null); setMobileList(false); }}
      onOpen={(id) => { setActiveId(id); setMobileList(false); }}
      onDelete={remove}
      userName={user?.name ?? ""}
    />
  );

  return (
    <div className={cn("flex min-h-0", preview ? "h-[calc(100dvh-3.5rem-33px)]" : "h-[calc(100dvh-3.5rem)]")}>
      <aside className="hidden w-72 shrink-0 border-r bg-card lg:flex">{list}</aside>
      <Sheet open={mobileList} onOpenChange={setMobileList}>
        <SheetContent side="left" className="w-80 p-0"><SheetTitle className="sr-only">Conversations</SheetTitle>{list}</SheetContent>
      </Sheet>

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b px-3 py-2 lg:hidden">
          <Button variant="ghost" size="sm" onClick={() => setMobileList(true)}><PanelLeft className="mr-1.5 h-4 w-4" />Conversations</Button>
          <Button variant="ghost" size="icon" className="ml-auto" aria-label="New chat" onClick={() => setActiveId(null)}><MessageSquarePlus className="h-4 w-4" /></Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6">
            {emergency && (
              <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div className="flex-1">
                  <p className="font-semibold text-destructive">This may be a medical emergency.</p>
                  <p className="mt-0.5 text-foreground">If you or someone else has severe symptoms, call your local emergency number or go to the nearest emergency department now.</p>
                </div>
                <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setEmergency(false)}>Dismiss</button>
              </div>
            )}

            {messages.length === 0 ? (
              <Welcome onPick={(s) => void send(s)} />
            ) : (
              <div className="space-y-6">
                {messages.map((m) => <Bubble key={m.id} m={m} threadId={activeId ?? ""} />)}
                {sending && (
                  <div className="flex items-center gap-3" aria-live="polite">
                    <Avatar />
                    <div className="flex gap-1 rounded-2xl bg-muted px-4 py-3">
                      {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 150}ms` }} />)}
                    </div>
                    <span className="text-xs text-muted-foreground">MediAssist AI is thinking…</span>
                  </div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t bg-background px-4 pb-4 pt-3">
          <form className="mx-auto max-w-3xl" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
            <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-card focus-within:ring-2 focus-within:ring-ring/40">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }}
                placeholder="Ask about symptoms, reports, medication…"
                rows={1}
                maxLength={4000}
                className="max-h-40 min-h-[44px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                aria-label="Message"
              />
              {sending ? (
                <Button type="button" size="icon" variant="outline" aria-label="Stop" onClick={() => abortRef.current?.abort()}><Square className="h-4 w-4" /></Button>
              ) : (
                <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim()}><Send className="h-4 w-4" /></Button>
              )}
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">{DISCLAIMER}</p>
          </form>
        </div>
      </section>
    </div>
  );
}

function Avatar() {
  return <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><Bot className="h-4 w-4" /></div>;
}

function Welcome({ onPick }: { onPick: (s: string) => void }) {
  return (
    <div className="flex flex-col items-center pt-8 text-center sm:pt-16">
      <LogoMark className="h-12 w-12" />
      <h1 className="mt-5 text-2xl font-semibold text-foreground sm:text-3xl">Hello! I'm MediAssist AI.</h1>
      <p className="mt-2 text-muted-foreground">Your intelligent healthcare companion. How can I assist you today?</p>
      <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => onPick(s)} className="rounded-xl border bg-card px-4 py-3 text-left text-sm text-foreground shadow-card transition-colors hover:border-primary/50 hover:bg-accent">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function Bubble({ m, threadId }: { m: ChatMessage; threadId: string }) {
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  if (m.role === "user") {
    return (
      <div className="flex flex-col items-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-sm text-navy-foreground">{m.content}</div>
        <span className="mt-1 text-[11px] text-muted-foreground">{fmtTime(m.createdAt)}</span>
      </div>
    );
  }
  const feedback = async (v: "up" | "down") => {
    try {
      await chatService.feedback(m.id, threadId, v);
      setVote(v);
      toast.success("Thanks for your feedback");
    } catch (e) {
      toast.error(isPending(e) ? "Feedback isn't connected to the backend yet." : apiErrorMessage(e));
    }
  };
  return (
    <div className="flex gap-3">
      <Avatar />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">MediAssist AI</span>
          {m.agent && <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{m.agent}</span>}
          <span>{fmtTime(m.createdAt)}</span>
        </div>
        <div className={cn("md text-sm text-foreground", m.error && "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-destructive")}>
          <ReactMarkdown>{m.content}</ReactMarkdown>
        </div>
        {!m.error && (
          <div className="mt-2 flex gap-1 text-muted-foreground">
            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Copy response" onClick={() => { void navigator.clipboard.writeText(m.content); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
            <Button variant="ghost" size="icon" className={cn("h-7 w-7", vote === "up" && "text-primary")} aria-label="Helpful" onClick={() => void feedback("up")}><ThumbsUp className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className={cn("h-7 w-7", vote === "down" && "text-destructive")} aria-label="Not helpful" onClick={() => void feedback("down")}><ThumbsDown className="h-3.5 w-3.5" /></Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ConversationList(p: {
  threads: ChatThread[]; activeId: string | null; query: string; setQuery: (q: string) => void;
  onNew: () => void; onOpen: (id: string) => void; onDelete: (id: string) => void; userName: string;
}) {
  return (
    <div className="flex h-full w-full flex-col">
      <div className="space-y-3 p-3">
        <Button className="w-full justify-start" onClick={p.onNew}><MessageSquarePlus className="mr-2 h-4 w-4" />New chat</Button>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={p.query} onChange={(e) => p.setQuery(e.target.value)} placeholder="Search conversations" className="pl-8" />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2">
        {p.threads.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">No conversations yet.</p>
        ) : (
          p.threads.map((t) => (
            <div key={t.id} className={cn("group grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg", t.id === p.activeId ? "bg-accent" : "hover:bg-muted")}>
              <button className="min-w-0 px-3 py-2 text-left" onClick={() => p.onOpen(t.id)}>
                <p className="truncate text-sm text-foreground">{t.title}</p>
                <p className="text-[11px] text-muted-foreground">{fmtDate(t.updatedAt)}</p>
              </button>
              <Button variant="ghost" size="icon" className="mr-1 h-7 w-7 opacity-60 group-hover:opacity-100" aria-label={`Delete ${t.title}`} onClick={() => p.onDelete(t.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>
      <div className="border-t p-3 text-xs text-muted-foreground">
        <p className="truncate font-medium text-foreground">{p.userName}</p>
        <p>{ENDPOINTS.chat.threads ? "History synced with server" : "History saved on this device"}</p>
      </div>
    </div>
  );
}
