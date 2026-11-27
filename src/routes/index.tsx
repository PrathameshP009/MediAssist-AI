import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Bot, CalendarCheck, FileSearch, Lock, MessagesSquare, ShieldCheck, Stethoscope, UserCheck, Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/app/Logo";
import { ThemeToggle } from "@/components/app/ThemeToggle";
import { DISCLAIMER } from "@/utils/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediAssist AI — Intelligent Healthcare. Powered by AI." },
      { name: "description", content: "AI medical assistant, specialised agents, report help and doctor appointments in one platform." },
      { property: "og:title", content: "MediAssist AI — Intelligent Healthcare. Powered by AI." },
      { property: "og:description", content: "Your intelligent healthcare companion for medical assistance and doctor consultations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: MessagesSquare, title: "AI Medical Assistant", text: "Ask health questions in plain language and keep separate conversations for each topic." },
  { icon: Bot, title: "Specialised AI agents", text: "Five specialised agents. Your question is routed to the right one automatically." },
  { icon: FileSearch, title: "Medical report help", text: "Upload a PDF report and get explanations of the terms and values in it." },
  { icon: CalendarCheck, title: "Appointment booking", text: "Find a doctor by name or speciality and request a time that suits you." },
];

const STEPS = [
  { icon: UserCheck, title: "Create your account", text: "Register as a patient or doctor." },
  { icon: MessagesSquare, title: "Ask MediAssist AI", text: "Describe symptoms, questions or upload a report." },
  { icon: Bot, title: "Agents collaborate", text: "The right specialised agent prepares an answer." },
  { icon: Stethoscope, title: "See a doctor", text: "Book an appointment when you need professional care." },
];

const FAQ: Array<[string, string]> = [
  ["Does MediAssist AI replace my doctor?", "No. It gives informational guidance only and does not diagnose or prescribe. Always consult a qualified professional for medical decisions."],
  ["What happens in an emergency?", "MediAssist AI is not an emergency service. If you have severe symptoms such as chest pain or difficulty breathing, call your local emergency number immediately."],
  ["Are my conversations private?", "Conversations are tied to your account, and each conversation keeps its own memory, separate from other users."],
  ["Which reports can I upload?", "PDF and image files of reports such as CBC, thyroid panels, lipid profiles and general blood tests."],
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Logo />
          <nav className="ml-6 hidden gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#security" className="hover:text-foreground">Security</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" asChild className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
            <Button asChild><Link to="/register">Get started</Link></Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Agentic AI for everyday healthcare
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-foreground sm:text-5xl lg:text-[56px]">
            Intelligent Healthcare.<br /><span className="text-primary">Powered by AI.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Your intelligent healthcare companion for medical assistance, doctor consultations, and smarter healthcare management.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild><Link to="/register">Get Started <ArrowRight className="ml-1.5 h-4 w-4" /></Link></Button>
            <Button size="lg" variant="outline" asChild><a href="#features">Explore Features</a></Button>
          </div>
          <p className="mt-6 max-w-lg text-xs text-muted-foreground">{DISCLAIMER}</p>
        </div>

        {/* Static illustration of the chat interface (not a live conversation). */}
        <div className="rounded-2xl border bg-card p-4 shadow-card" aria-label="Chat interface illustration">
          <div className="flex items-center gap-2 border-b pb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-primary"><Bot className="h-4 w-4" /></div>
            <div><p className="text-sm font-semibold">MediAssist AI</p><p className="text-xs text-muted-foreground">Example conversation</p></div>
          </div>
          <div className="space-y-3 py-4 text-sm">
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-navy-foreground">
              What does a high LDL value on my lipid report mean?
            </div>
            <div className="max-w-[88%] rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-foreground">
              LDL is often called “bad” cholesterol. A higher value can raise long-term heart risk. I can explain the reference ranges on your report and suggest questions to ask your doctor.
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm text-muted-foreground">
            <span className="flex-1">Ask about symptoms, reports or medication…</span>
            <span className="rounded-lg bg-primary p-1.5 text-primary-foreground"><Send className="h-3.5 w-3.5" /></span>
          </div>
        </div>
      </section>

      <section id="features" className="border-y bg-card py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-3xl font-semibold text-foreground">Everything in one care companion</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Built around an agentic AI system that routes each question to the right specialist agent.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border bg-background p-5">
                <div className="mb-4 inline-flex rounded-lg bg-secondary p-2.5 text-secondary-foreground"><f.icon className="h-5 w-5" /></div>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-semibold text-foreground">How it works</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="font-display text-sm font-semibold text-primary">0{i + 1}</span>
              <div className="mt-3 flex items-center gap-2"><s.icon className="h-5 w-5 text-primary" /><h3 className="font-semibold">{s.title}</h3></div>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="security" className="bg-navy py-20 text-navy-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold">Security and privacy by design</h2>
            <p className="mt-3 opacity-80">Your health information deserves care. MediAssist AI is designed so each person only sees what they are allowed to see.</p>
          </div>
          <ul className="space-y-4 text-sm">
            {[
              [Lock, "Account-based access", "Every request is tied to your signed-in account."],
              [ShieldCheck, "Role-based permissions", "Patients, doctors and administrators each get their own workspace."],
              [MessagesSquare, "Isolated conversation memory", "Each conversation keeps its own context, never mixed with other users."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Lock;
              return (
                <li key={t as string} className="flex gap-3">
                  <I className="mt-0.5 h-5 w-5 shrink-0" />
                  <div><p className="font-medium">{t as string}</p><p className="opacity-75">{d as string}</p></div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-20">
        <h2 className="text-3xl font-semibold text-foreground">Frequently asked questions</h2>
        <Accordion type="single" collapsible className="mt-8">
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-md text-xs">{DISCLAIMER}</p>
          <p className="text-xs">© {new Date().getFullYear()} MediAssist AI</p>
        </div>
      </footer>
    </div>
  );
}
