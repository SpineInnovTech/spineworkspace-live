import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

export type StepState = "not_started" | "blocked" | "running" | "partial" | "verified" | "failed" | "revoked";

const stateLabel: Record<StepState, string> = {
  not_started: "Not started",
  blocked: "Blocked",
  running: "Running",
  partial: "Partial",
  verified: "Verified",
  failed: "Failed",
  revoked: "Revoked",
};

export function StateBadge({ state }: { state: StepState }) {
  const variant = state === "verified" ? "default" : state === "failed" || state === "revoked" ? "destructive" : state === "blocked" ? "outline" : "secondary";
  return <Badge variant={variant}>{stateLabel[state]}</Badge>;
}

export function ScreenHeader({ title, intro, children }: { title: string; intro: string; children?: ReactNode }) {
  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        {children}
      </div>
      <p className="max-w-2xl text-muted-foreground">{intro}</p>
      <PreviewNotice />
    </header>
  );
}

export function PreviewNotice() {
  return (
    <div className="rounded-md border border-dashed border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
      Screen layout only. Nothing here is connected yet, so every item shows its real state: not connected, not started or unverified.
    </div>
  );
}
