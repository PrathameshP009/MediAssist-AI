# MediAssist AI — Backend Integration Guide

The frontend talks only to your existing **FastAPI** backend. It contains no AI model, no agents,
no database and no backend of its own.

## 1. Configure the base URL

```
cp .env.example .env
VITE_API_BASE_URL=http://localhost:8000
```

Allow the frontend origin in FastAPI CORS (e.g. `http://localhost:8080` and your deployed URL):

```python
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:8080"], allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
```

## 2. Endpoint map — `src/services/endpoints.ts`

Every endpoint is declared in one file. `null` = integration pending: the screen renders an
"Integration pending" notice and makes no request. Replace `null` with your real path.
`{id}` placeholders are filled automatically.

| Key | Status | Expected method · body → response |
| --- | --- | --- |
| `chat.send` | **Confirmed: `/agent-chat`** | POST `{ message, thread_id? }` → reply text in one of `response / reply / answer / message / output / content`, optional `thread_id`, optional `agent` / `agent_type` |
| `auth.login` | pending | POST `{ email, password }` (or OAuth2 form if `loginFormat: "form"`) → `{ access_token, user? }` |
| `auth.me` | pending | GET → `{ id, email, full_name \| name, role: "PATIENT" \| "DOCTOR" \| "ADMIN" }` (used when login doesn't return the user) |
| `auth.register` | pending | POST `{ name, email, password, role }` |
| `auth.logout`, `auth.forgotPassword` | pending | POST |
| `chat.threads`, `chat.threadMessages`, `chat.deleteThread`, `chat.feedback` | pending | history list / messages / DELETE / POST `{ message_id, thread_id, value }` |
| `agents.list` | pending | GET → `[{ id, name, description, responsibilities[], available? }]` |
| `doctors.list`, `doctors.slots` (`{id}`, `?date=YYYY-MM-DD`), `doctors.availability` | pending | Doctor[] / `[{ start, end?, available }]` / PUT |
| `appointments.mine`, `.book`, `.cancel` (`{id}`), `.respond` (`{id}`, `{ action }`) | pending | Appointment[] / POST `{ doctor_id, scheduled_at, reason }` |
| `patients.profile` (GET/PUT), `.history`, `.stats`, `.doctorPatients`, `.consultations`, `.doctorStats` | pending | see `src/types/index.ts` |
| `reports.list`, `reports.upload` (multipart `file`, `category`) | pending | MedicalReport[] |
| `admin.stats`, `.users`, `.doctors`, `.verifyDoctor` (`{id}`), `.appointments`, `.activity` | pending | — |

Types for each shape live in `src/types/index.ts`; adjust them to your Pydantic models.

## 3. Authentication

- Token is sent as `Authorization: Bearer <token>` by the Axios interceptor (`src/services/api.ts`).
- The token is kept in `sessionStorage`; passwords are never stored.
- If your backend uses HttpOnly cookies instead, set `withCredentials: true` on the Axios instance
  and return the user from login/`me`.
- A `401` signs the user out; `403/404/422/5xx` show safe messages (FastAPI `detail` arrays are formatted).
- Route guards in the UI are convenience only — **the backend must enforce roles on every endpoint**.

## 4. Chat & conversation memory

- A new conversation creates a `crypto.randomUUID()` `thread_id`; follow-up messages reuse it.
- User isolation comes from the authenticated token on `/agent-chat`.
- Until `chat.threads` exists, the conversation list (ids, titles, message copies) is stored per
  user in this browser's `localStorage`. Deleting a conversation then only removes it locally.
- Requests are plain REST (no streaming). Stop cancels the request with an `AbortController`.

## 5. Interface preview

The login page offers "Explore the interface" for each role. It opens the screens without a backend
session and shows no data — useful for demos while the backend is offline.
