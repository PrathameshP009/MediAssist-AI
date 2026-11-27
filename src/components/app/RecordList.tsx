/** Generic list for backend records whose exact shape isn't documented yet. Shows only what the backend returns. */
export function RecordList({ rows }: { rows: Array<Record<string, unknown>> }) {
  return (
    <ul className="divide-y">
      {rows.map((r, i) => (
        <li key={String(r["id"] ?? i)} className="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-3">
          {Object.entries(r).filter(([k]) => k !== "id").slice(0, 6).map(([k, v]) => (
            <div key={k} className="min-w-0"><span className="text-xs text-muted-foreground">{k.replace(/_/g, " ")}</span><p className="truncate">{typeof v === "object" ? JSON.stringify(v) : String(v)}</p></div>
          ))}
        </li>
      ))}
    </ul>
  );
}
