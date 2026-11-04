"use client";
import { AlertTriangle, Ban, Clock, FileQuestion, Loader2, Lock, PlugZap, SearchX, WifiOff } from "lucide-react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
export type DataState = "loading" | "checking-session" | "unauthenticated" | "no-membership" | "denied" | "empty" | "auth-required" | "not-found" | "unavailable" | "partial" | "stale" | "ready" | "catalog" | "unbound";
interface DataStateBoundaryProps { state: DataState; notice?: string; onRetry?: () => void; onSignIn?: () => void; children?: React.ReactNode; emptyAction?: React.ReactNode; timestamp?: string; diagnosticRef?: string; }
const stateConfig: Record<DataState, { icon: React.ComponentType<{ className?: string }>; title: string; tone: string }> = {
  loading: { icon: Loader2, title: "Loading", tone: "text-muted-foreground" },
  "checking-session": { icon: Loader2, title: "Checking session", tone: "text-muted-foreground" },
  unauthenticated: { icon: Lock, title: "Sign in required", tone: "text-amber-600" },
  "no-membership": { icon: FileQuestion, title: "No workspace access", tone: "text-muted-foreground" },
  denied: { icon: Ban, title: "Access denied", tone: "text-destructive" },
  empty: { icon: SearchX, title: "No records yet", tone: "text-muted-foreground" },
  "auth-required": { icon: PlugZap, title: "Authorization required", tone: "text-amber-600" },
  "not-found": { icon: FileQuestion, title: "Not found", tone: "text-muted-foreground" },
  unavailable: { icon: WifiOff, title: "Service unavailable", tone: "text-destructive" },
  partial: { icon: AlertTriangle, title: "Partial data", tone: "text-amber-600" },
  stale: { icon: Clock, title: "Stale data", tone: "text-amber-600" },
  ready: { icon: Loader2, title: "", tone: "" },
  catalog: { icon: Loader2, title: "", tone: "" },
  unbound: { icon: PlugZap, title: "Not connected", tone: "text-muted-foreground" },
};
export function DataStateBoundary({ state, notice, onRetry, onSignIn, children, emptyAction, timestamp, diagnosticRef }: DataStateBoundaryProps) {
  if (state === "ready" || state === "catalog") return <>{children}</>;
  const config = stateConfig[state];
  const Icon = config.icon;
  const isLoading = state === "loading" || state === "checking-session";
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center">
      <div className={`flex size-10 items-center justify-center rounded-full bg-muted ${config.tone}`}><Icon className={`size-5 ${isLoading ? "animate-spin" : ""}`} /></div>
      <p className="text-sm font-medium text-foreground">{config.title}</p>
      {notice ? <p className="max-w-md text-sm leading-6 text-muted-foreground">{notice}</p> : null}
      {timestamp && (state === "partial" || state === "stale") ? <p className="text-xs text-muted-foreground">Last updated: {timestamp}</p> : null}
      {diagnosticRef && state === "unavailable" ? <p className="font-mono text-xs text-muted-foreground">Ref: {diagnosticRef}</p> : null}
      <div className="mt-1 flex items-center gap-2">
        {state === "unauthenticated" && onSignIn ? <Button size="sm" onClick={onSignIn}>Sign in</Button> : null}
        {state === "unavailable" && onRetry ? <Button size="sm" variant="outline" onClick={onRetry}>Try again</Button> : null}
        {state === "empty" && emptyAction ? emptyAction : null}
        {state === "auth-required" && onRetry ? <Button size="sm" variant="outline" onClick={onRetry}>Authorize</Button> : null}
      </div>
    </div>
  );
}
