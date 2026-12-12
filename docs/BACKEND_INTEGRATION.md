# MediAssist AI — Backend Integration Guide

The frontend talks only to your existing **FastAPI** backend. It contains no AI model, no agents,
no database and no backend of its own.

## 1. Configure the base URL

```
cp .env.example .env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Allow the frontend origin in FastAPI CORS (e.g. `http://localhost:8080` and your deployed URL):

The local Swagger documentation is at `http://127.0.0.1:8000/docs` and the OpenAPI specification
at `http://127.0.0.1:8000/openapi.json`. These document URLs do not confirm any additional
application contracts. Upload the OpenAPI JSON to map pending endpoints without guessing.
Change only `VITE_API_BASE_URL` when a public server is available; paths stay deployment-independent.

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
| `auth.login` | **Confirmed: `/login`** | POST `{ email, password }` → `{ access_token, token_type, role, full_name }` |
| `auth.me` | **Confirmed: `/me`** | GET → `{ id, full_name, email, role, is_approved }` |
| `auth.register` | **Confirmed: `/register/patient`, `/register/doctor`** | POST `{ full_name, email, password }` (password 8–128) |

`/patient/dashboard` and `/doctor/dashboard` exist but their OpenAPI response schema is empty, so they are not wired until the response shape is known.
| `auth.logout`, `auth.forgotPassword` | pending | POST |
| `chat.threads`, `chat.threadMessages`, `chat.deleteThread`, `chat.feedback` | pending | history list / messages / DELETE / POST `{ message_id, thread_id, value }` |
| `agents.list` | pending | GET → `[{ id, name, description, responsibilities[], available? }]` |
| `doctors.list`, `doctors.slots` (`{id}`, `?date=YYYY-MM-DD`), `doctors.availability` | pending | Doctor[] / `[{ start, end?, available }]` / PUT |
| `appointments.mine`, `.book`, `.cancel` (`{id}`), `.respond` (`{id}`, `{ action }`) | pending | Appointment[] / POST `{ doctor_id, scheduled_at, reason }` |
| `patients.profile` (GET/PUT), `.history`, `.stats`, `.doctorPatients`, `.consultations`, `.doctorStats` | pending | see `src/types/index.ts` |
| `reports.list`, `reports.upload` (multipart `file`, `category`) | pending | MedicalReport[] |
| `admin.pendingDoctors` | **Confirmed: `/admin/doctors/pending`** | GET → list of doctors read as `{ id, full_name, email }` (a bare array, or one array inside an object) |
| `admin.approveDoctor`, `admin.rejectDoctor` | **Confirmed: `/admin/doctors/{id}/approve`, `/reject`** | PATCH, no body |
| `admin.stats` | **Confirmed: `/admin/dashboard`** | GET → `{ message, admin, total_patients, total_doctors, pending_doctors, approved_doctors, rejected_doctors }`. Cards use `total_patients`, `total_doctors`, `pending_doctors`; no total-users or appointments figure is sent, so those cards stay blank |
| `admin.users`, `.doctors`, `.appointments`, `.activity` | pending | `/admin/users` exists but its response schema is empty; no activity route exists |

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

## 6. Backend diagnostics

Open `/diagnostics` from sign-in or any role's Settings page. Checks run in the visitor's
browser against the configured `VITE_API_BASE_URL`: HEAD at the base URL and OPTIONS with
JSON Content-Type at the configured chat path. No POST is sent, no token or cookies are
attached, and response bodies are never read. Requests time out after 10 seconds.

A readable HTTP error (including 404/405) establishes connectivity, not application health.
The OPTIONS check tests only that request's browser CORS access; it does not prove that
POST, bearer Authorization, authentication, or any medical workflow works. Browser network
failures cannot conclusively separate CORS from DNS, TLS or connection errors; inspect
browser Network details and FastAPI logs. The pending endpoint list is derived directly
from the endpoint map, without contacting those endpoints.
