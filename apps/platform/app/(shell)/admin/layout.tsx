import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { AdminSubnav } from "@/components/admin/admin-subnav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-6 py-6">
      <header className="mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--primary)]/15 text-[var(--primary)]">
            <ShieldCheck className="h-4 w-4" aria-hidden />
          </span>
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Platform Control Board
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground text-balance">
          Super-admin control plane
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
          Govern the entire SpineWorkspace fleet — every tenant, agent, worker, the Brain, and the
          Capability Manager from one control plane.
        </p>
      </header>

      <AdminSubnav />

      <div className="mt-6">{children}</div>
    </div>
  );
}
