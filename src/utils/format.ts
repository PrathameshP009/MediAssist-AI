export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
export const fmtDateTime = (iso: string) => `${fmtDate(iso)} · ${fmtTime(iso)}`;

const EMERGENCY = [
  "chest pain", "can't breathe", "cannot breathe", "difficulty breathing", "shortness of breath",
  "unconscious", "fainted", "seizure", "stroke", "heart attack", "severe bleeding", "suicid",
  "kill myself", "overdose", "slurred speech", "face drooping",
];
/** Client-side safety net only; the backend remains responsible for triage. */
export const looksLikeEmergency = (text: string) => EMERGENCY.some((k) => text.toLowerCase().includes(k));

export const DISCLAIMER =
  "MediAssist AI provides informational assistance and does not replace professional medical diagnosis or treatment.";
