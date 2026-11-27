import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" className="fill-primary-foreground" />
      <circle cx="16" cy="16" r="2.2" className="fill-primary" />
      <path d="M22 9.5 25 7" className="stroke-secondary" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="25" cy="7" r="2" className="fill-secondary" />
    </svg>
  );
}

export function Logo({ className, to = "/" }: { className?: string; to?: "/" }) {
  return (
    <Link to={to} className={cn("flex items-center gap-2.5 font-display", className)}>
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight">
        MediAssist <span className="text-primary">AI</span>
      </span>
    </Link>
  );
}
