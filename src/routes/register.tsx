import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AuthShell } from "@/components/app/AuthShell";
import { PendingNotice } from "@/components/app/states";
import { authService } from "@/services/auth.service";
import { apiErrorMessage } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — MediAssist AI" },
      { name: "description", content: "Create a patient or doctor account on MediAssist AI." },
      { property: "og:title", content: "Create account — MediAssist AI" },
      { property: "og:description", content: "Create a patient or doctor account on MediAssist AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "", role: "PATIENT" as "PATIENT" | "DOCTOR" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (f.name.trim().length < 2) n["name"] = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) n["email"] = "Enter a valid email address.";
    if (f.password.length < 8) n["password"] = "Use at least 8 characters.";
    if (f.confirm !== f.password) n["confirm"] = "Passwords don't match.";
    setErrors(n);
    if (Object.keys(n).length) return;
    setBusy(true);
    try {
      await authService.register({ name: f.name.trim(), email: f.email.trim(), password: f.password, role: f.role });
      toast.success("Account created. Please sign in.");
      await navigate({ to: "/login" });
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (id: "name" | "email" | "password" | "confirm", label: string, type = "text", ac?: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} autoComplete={ac} value={f[id]} onChange={set(id)} aria-invalid={!!errors[id]} />
      {errors[id] && <p className="text-xs text-destructive">{errors[id]}</p>}
    </div>
  );

  return (
    <AuthShell title="Create your account" subtitle="Join MediAssist AI as a patient or doctor.">
      {!ENDPOINTS.auth.register && <div className="mb-5"><PendingNotice feature="Registration" compact /></div>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <RadioGroup value={f.role} onValueChange={(v) => setF({ ...f, role: v as "PATIENT" | "DOCTOR" })} className="grid grid-cols-2 gap-2">
          {(["PATIENT", "DOCTOR"] as const).map((r) => (
            <Label key={r} htmlFor={`role-${r}`} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent">
              <RadioGroupItem id={`role-${r}`} value={r} /> {r === "PATIENT" ? "Patient" : "Doctor"}
            </Label>
          ))}
        </RadioGroup>
        {field("name", "Full name", "text", "name")}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", "new-password")}
        {field("confirm", "Confirm password", "password", "new-password")}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create account
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
