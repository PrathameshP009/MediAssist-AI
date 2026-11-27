import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { setUnauthorizedHandler, tokenStore } from "@/services/api";
import { authService } from "@/services/auth.service";
import type { LoginPayload, Role, User } from "@/types";

type Status = "loading" | "authenticated" | "anonymous";
interface AuthCtx {
  user: User | null;
  status: Status;
  /** True for the "explore the interface" session: not signed in to the backend, no data. */
  preview: boolean;
  login: (p: LoginPayload) => Promise<User>;
  startPreview: (role: Role) => void;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);
const USER_KEY = "mediassist.user";
const PREVIEW_KEY = "mediassist.preview";

export const dashboardFor = (role: Role) =>
  role === "DOCTOR" ? "/doctor/dashboard" : role === "ADMIN" ? "/admin/dashboard" : "/patient/dashboard";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [preview, setPreview] = useState(false);

  const clear = useCallback(() => {
    tokenStore.clear();
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(PREVIEW_KEY);
    setUser(null);
    setPreview(false);
    setStatus("anonymous");
  }, []);

  useEffect(() => {
    const cached = sessionStorage.getItem(USER_KEY);
    const isPreview = sessionStorage.getItem(PREVIEW_KEY) === "1";
    const parsed = cached ? (JSON.parse(cached) as User) : null;
    if (parsed && (isPreview || tokenStore.get())) {
      setUser(parsed);
      setPreview(isPreview);
      setStatus("authenticated");
    } else setStatus("anonymous");
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (sessionStorage.getItem(PREVIEW_KEY) === "1") return;
      toast.error("Your session has expired. Please sign in again.");
      clear();
    });
    return () => setUnauthorizedHandler(null);
  }, [clear]);

  const login = useCallback(async (p: LoginPayload) => {
    const { token, user: fromLogin } = await authService.login(p);
    if (token) tokenStore.set(token);
    const u = fromLogin ?? (await authService.me());
    if (!u) {
      tokenStore.clear();
      throw new Error("Signed in, but the server did not return a user role.");
    }
    sessionStorage.setItem(USER_KEY, JSON.stringify(u));
    sessionStorage.removeItem(PREVIEW_KEY);
    setUser(u);
    setPreview(false);
    setStatus("authenticated");
    return u;
  }, []);

  const startPreview = useCallback((role: Role) => {
    const u: User = { id: `preview-${role.toLowerCase()}`, name: "Preview user", email: "", role };
    sessionStorage.setItem(USER_KEY, JSON.stringify(u));
    sessionStorage.setItem(PREVIEW_KEY, "1");
    setUser(u);
    setPreview(true);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    if (!preview) await authService.logout();
    clear();
  }, [clear, preview]);

  const value = useMemo(() => ({ user, status, preview, login, startPreview, logout }), [user, status, preview, login, startPreview, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
