import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { LoginPayload, RegisterPayload, Role, User } from "@/types";

const ROLES: Role[] = ["PATIENT", "DOCTOR", "ADMIN"];

export function normalizeUser(raw: unknown): User | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const role = String(r["role"] ?? "").toUpperCase() as Role;
  if (!ROLES.includes(role)) return null;
  const email = String(r["email"] ?? "");
  return {
    id: String(r["id"] ?? r["user_id"] ?? email),
    name: String(r["full_name"] ?? r["name"] ?? r["username"] ?? email),
    email,
    role,
  };
}

export const authService = {
  async login(p: LoginPayload): Promise<{ token: string | null; user: User | null }> {
    const url = endpoint(ENDPOINTS.auth.login, "Sign-in");
    const body =
      ENDPOINTS.loginFormat === "form"
        ? new URLSearchParams({ username: p.email, password: p.password })
        : p;
    const { data } = await api.post<Record<string, unknown>>(url, body);
    const token = (data["access_token"] ?? data["token"] ?? null) as string | null;
    const u = normalizeUser(data["user"] ?? data);
    // /login returns no id/email; the context then loads the full profile from /me.
    return { token, user: u && u.email ? u : null };
  },
  async register(p: RegisterPayload) {
    const url = endpoint(ENDPOINTS.auth.register, "Registration", { role: p.role.toLowerCase() });
    const { data } = await api.post(url, { full_name: p.name, email: p.email, password: p.password });
    return data;
  },
  async me(): Promise<User | null> {
    const { data } = await api.get(endpoint(ENDPOINTS.auth.me, "Current user"));
    return normalizeUser(data);
  },
  async logout() {
    if (ENDPOINTS.auth.logout) await api.post(ENDPOINTS.auth.logout).catch(() => undefined);
  },
  async forgotPassword(email: string) {
    await api.post(endpoint(ENDPOINTS.auth.forgotPassword, "Password reset"), { email });
  },
};
