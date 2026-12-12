<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Frontend only: the user's FastAPI backend (Ollama agents, PostgreSQL, auth) is the brain; never add a backend, database, Cloud or AI gateway chat.
- All backend paths live in src/services/endpoints.ts; `null` means pending and services throw PendingIntegrationError — never fake data or responses.
- Confirmed contracts (from user OpenAPI): POST /agent-chat, POST /login, GET /me, POST /register/{patient|doctor}, GET /admin/doctors/pending, PATCH /admin/doctors/{id}/approve|reject, GET /admin/dashboard (total_patients, total_doctors, pending_doctors, approved_doctors, rejected_doctors); everything else stays pending.
- A stat card with no backend field stays blank; never derive it from other figures.
- A 2xx body a screen cannot read throws UnexpectedResponseError; never render it as an empty list.
- Role layouts (patient/doctor/admin.tsx) are ssr:false because the session lives in sessionStorage.
- Conversation index is localStorage per user until a history endpoint exists.
- Diagnostics use isolated browser HEAD/OPTIONS probes with credentials omitted and no response-body parsing; this checks connectivity without sending tokens or patient payloads.
