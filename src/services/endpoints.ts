/**
 * Single source of truth for backend endpoints.
 *
 * Paths marked "confirmed" come from the backend's OpenAPI file. Every `null` entry is an
 * integration placeholder: the UI for it exists, and the matching service
 * throws PendingIntegrationError until you put your real FastAPI path here.
 * `{id}` placeholders are filled by the services. See docs/BACKEND_INTEGRATION.md.
 */
type Ep = string | null;
const PENDING: Ep = null;

export const ENDPOINTS = {
  auth: {
    login: "/login" as Ep, // confirmed (OpenAPI): { email, password } -> { access_token, token_type, role, full_name }
    register: "/register/{role}" as Ep, // confirmed: /register/patient | /register/doctor, { full_name, email, password }
    me: "/me" as Ep, // confirmed: { id, full_name, email, role, is_approved }
    logout: PENDING,
    forgotPassword: PENDING,
    updateProfile: PENDING,
  },
  chat: {
    send: "/agent-chat" as Ep, // confirmed: { message, thread_id? }
    threads: PENDING, // GET list of the user's threads
    threadMessages: PENDING, // GET /.../{id}
    deleteThread: PENDING, // DELETE /.../{id}
    feedback: PENDING,
  },
  agents: { list: PENDING },
  doctors: { list: PENDING, detail: PENDING, slots: PENDING, availability: PENDING },
  appointments: {
    mine: PENDING,
    book: PENDING,
    cancel: PENDING,
    respond: PENDING, // doctor accept / reject: {id}
  },
  patients: {
    profile: PENDING,
    history: PENDING,
    stats: PENDING,
    doctorPatients: PENDING,
    consultations: PENDING,
    doctorStats: PENDING,
  },
  reports: { list: PENDING, upload: PENDING, detail: PENDING },
  admin: {
    stats: "/admin/dashboard" as Ep, // confirmed path; response schema is empty in OpenAPI, so numeric fields are read by their own names
    users: PENDING,
    doctors: PENDING,
    pendingDoctors: "/admin/doctors/pending" as Ep, // confirmed path; response schema is empty in OpenAPI, rows read as { id, full_name, email }
    approveDoctor: "/admin/doctors/{id}/approve" as Ep, // confirmed: PATCH
    rejectDoctor: "/admin/doctors/{id}/reject" as Ep, // confirmed: PATCH
    appointments: PENDING,
    activity: PENDING,
  },
  /** "json" sends { email, password }; "form" sends OAuth2 form fields username/password. */
  loginFormat: "json" as "json" | "form",
};
