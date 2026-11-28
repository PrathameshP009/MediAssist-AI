import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/app/AuthShell";
import { PendingNotice } from "@/components/app/states";
import { dashboardFor, useAuth } from "@/contexts/auth-context";
import { apiErrorMessage } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";
import type { Role } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — MediAssist AI" },
      { name: "description", content: "Sign in to your MediAssist AI account." },
      { property: "og:title", content: "Sign in — MediAssist AI" },
      { property: "og:description", content: "Sign in to your MediAssist AI account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const { login, startPreview } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const u = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${u.name}`);
      await navigate({ to: dashboardFor(u.role) });
    } catch (err) {
      toast.error(err instanceof Error && !("isAxiosError" in err) && err.name === "Error" ? err.message : apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const preview = (role: Role) => {
    startPreview(role);
    void navigate({ to: dashboardFor(role) });
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue to MediAssist AI.">
      {!ENDPOINTS.auth.login && <div className="mb-5"><PendingNotice feature="Sign-in" compact /></div>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Sign in
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to MediAssist AI? <Link to="/register" className="font-medium text-primary hover:underline">Create an account</Link>
      </p>
      <p className="mt-3 text-center text-sm"><Link to="/diagnostics" className="text-primary hover:underline">Backend diagnostics</Link></p>
      <div className="mt-8 rounded-lg border bg-muted/40 p-4">
        <p className="text-xs font-medium text-foreground">Explore the interface without signing in</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Shows the screens only — no backend account and no real data.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["PATIENT", "DOCTOR", "ADMIN"] as const).map((r) => (
            <Button key={r} size="sm" variant="outline" onClick={() => preview(r)}>{r.charAt(0) + r.slice(1).toLowerCase()}</Button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
