import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/app/AuthShell";
import { PendingNotice } from "@/components/app/states";
import { authService } from "@/services/auth.service";
import { apiErrorMessage } from "@/services/api";
import { ENDPOINTS } from "@/services/endpoints";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — MediAssist AI" },
      { name: "description", content: "Request a password reset for MediAssist AI." },
      { property: "og:title", content: "Reset password — MediAssist AI" },
      { property: "og:description", content: "Request a password reset for MediAssist AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };
  return (
    <AuthShell title="Reset your password" subtitle="We'll email you a link to set a new password.">
      {!ENDPOINTS.auth.forgotPassword && <div className="mb-5"><PendingNotice feature="Password reset" compact /></div>}
      {sent ? (
        <p className="rounded-lg bg-success p-4 text-sm text-success-foreground">If an account exists for {email}, a reset link is on its way.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <Button type="submit" className="w-full">Send reset link</Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link to="/login" className="text-primary hover:underline">Back to sign in</Link></p>
    </AuthShell>
  );
}
