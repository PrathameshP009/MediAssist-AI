import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { DISCLAIMER } from "@/utils/format";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy p-10 text-navy-foreground lg:flex">
        <Logo className="[&_span]:text-navy-foreground" />
        <div>
          <h2 className="text-3xl font-semibold leading-tight">Intelligent Healthcare.<br />Powered by AI.</h2>
          <p className="mt-3 max-w-sm opacity-75">Medical guidance, report help and appointments — in one secure workspace.</p>
        </div>
        <p className="max-w-sm text-xs opacity-60">{DISCLAIMER}</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
