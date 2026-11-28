import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, UploadCloud, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageBody } from "@/components/app/AppLayout";
import { EmptyState, PageHeader, Panel, PendingNotice, QueryView, noRetryOnPending } from "@/components/app/states";
import { reportService, validateReport } from "@/services/report.service";
import { apiErrorMessage } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import { fmtDate } from "@/utils/format";

export const Route = createFileRoute("/patient/reports")({
  head: () => ({ meta: [{"title": "Patient \u00b7 Medical Reports \u2014 MediAssist AI"}, {"name": "description", "content": "Medical Reports for the patient workspace in MediAssist AI."}, {"property": "og:title", "content": "Patient \u00b7 Medical Reports \u2014 MediAssist AI"}, {"property": "og:description", "content": "Medical Reports for the patient workspace in MediAssist AI."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Reports,
});

const CATEGORIES = ["CBC", "Blood report", "Thyroid", "Lipid profile", "General medical report"];

function Reports() {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState(CATEGORIES[4]!);
  const [progress, setProgress] = useState<number | null>(null);
  const list = useQuery({ queryKey: ["reports"], queryFn: reportService.list, retry: noRetryOnPending });

  const pick = (f: File | undefined) => {
    if (!f) return;
    const err = validateReport(f);
    if (err) { toast.error(err); return; }
    setFile(f);
  };
  const upload = async () => {
    if (!file) return;
    setProgress(0);
    try {
      await reportService.upload(file, category, setProgress);
      toast.success("Report uploaded", { description: "Processing has started." });
      setFile(null);
      void qc.invalidateQueries({ queryKey: ["reports"] });
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setProgress(null);
    }
  };

  return (
    <PageBody>
      <PageHeader title="Medical Reports" description="Upload a report and ask MediAssist AI to explain it." />
      <div className="grid gap-5 lg:grid-cols-5">
        <Panel title="Upload a report" className="lg:col-span-2">
          {!ENDPOINTS.reports.upload && <div className="mb-4"><PendingNotice feature="Report upload" compact /></div>}
          <button type="button" onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
            className="flex w-full flex-col items-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors hover:border-primary/50 hover:bg-accent">
            <UploadCloud className="h-8 w-8 text-primary" />
            <p className="mt-2 text-sm font-medium">{file ? file.name : "Drop a file or click to browse"}</p>
            <p className="text-xs text-muted-foreground">PDF, PNG or JPG · up to 10 MB</p>
          </button>
          <input ref={input} type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          <div className="mt-4 space-y-3">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Report category"><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            {progress !== null && <Progress value={progress} />}
            <Button className="w-full" disabled={!file || progress !== null} onClick={() => void upload()}>Upload report</Button>
          </div>
        </Panel>
        <Panel title="Your reports" className="lg:col-span-3">
          <QueryView query={list} empty={<EmptyState icon={<FileText className="h-5 w-5" />} title="No reports uploaded" />}>
            {(reports) => (
              <ul className="divide-y">
                {reports.map((r) => (
                  <li key={r.id} className="py-3">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <div className="min-w-0"><p className="truncate font-medium">{r.filename}</p><p className="text-xs text-muted-foreground">{r.category ?? "Report"} · {fmtDate(r.uploaded_at)} · {r.status.toLowerCase()}</p></div>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/patient/chat" search={{ prompt: `Help me understand my ${r.category ?? "medical"} report "${r.filename}".` }}><MessagesSquare className="mr-1.5 h-3.5 w-3.5" />Ask</Link>
                      </Button>
                    </div>
                    {r.summary && <p className="mt-2 text-sm text-muted-foreground">{r.summary}</p>}
                  </li>
                ))}
              </ul>
            )}
          </QueryView>
        </Panel>
      </div>
    </PageBody>
  );
}
