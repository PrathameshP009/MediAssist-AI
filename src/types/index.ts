export type Role = "PATIENT" | "DOCTOR" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LoginPayload { email: string; password: string }
export interface RegisterPayload { name: string; email: string; password: string; role: Exclude<Role, "ADMIN"> }

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  agent?: string;
  error?: boolean;
}

export interface ChatThread {
  id: string; // thread_id sent to POST /agent-chat
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface AgentChatRequest { message: string; thread_id?: string }
export interface AgentChatResult { reply: string; thread_id: string; agent?: string }

export interface Agent {
  id: string;
  name: string;
  description: string;
  responsibilities: string[];
  available?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience_years?: number;
  bio?: string;
  verified?: boolean;
}

export interface TimeSlot { start: string; end?: string; available: boolean }

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "REJECTED" | "COMPLETED" | "CANCELLED";

export interface Appointment {
  id: string;
  doctor_name?: string;
  patient_name?: string;
  specialization?: string;
  scheduled_at: string;
  reason?: string;
  status: AppointmentStatus;
}

export interface BookAppointmentPayload { doctor_id: string; scheduled_at: string; reason: string }

export interface PatientProfile {
  name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  emergency_contact?: string;
  medical_history?: string[];
  allergies?: string[];
  medications?: string[];
}

export interface MedicalReport {
  id: string;
  filename: string;
  category?: string;
  uploaded_at: string;
  status: "UPLOADED" | "PROCESSING" | "PROCESSED" | "FAILED";
  summary?: string;
}

export interface DashboardStats { [key: string]: number }

export interface AdminUser { id: string; name: string; email: string; role: Role; active?: boolean }

/** A doctor awaiting admin approval (GET /admin/doctors/pending). */
export interface PendingDoctor { id: string; name: string; email: string }
