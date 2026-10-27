"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { refreshWorkProjectionSurface } from "@/lib/workbench/governed-capability-flow";
import { usePathname, useRouter } from "next/navigation";
interface Status {
  providers?: Array<{
    state: string;
    jobId?: string;
    lastCreamyAt?: string;
    lastFullSyncAt?: string;
    coverage?: string;
  }>;
  projection?: { status: string; records: number | null };
}
/** Runs for first entry and returning users. Server admission owns deduplication. */
export function WorkspaceInitialData({ scope }: { scope: string }) {
  const path = usePathname();
  const router = useRouter();
  const refreshed = useRef<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [admissionFailed, setAdmissionFailed] = useState(false);
  const [exhausted, setExhausted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    setStatus(null);
    setUnavailable(false);
    setAdmissionFailed(false);
    setExhausted(false);
    const url = `/api/onboarding/hydrate?next=${encodeURIComponent(path || "/workspace/my-work")}`;
    const poll = async () => {
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
        });
        if (!response.ok) throw new Error("unavailable");
        const next = (await response.json()) as Status;
        if (!controller.signal.aborted) {
          setStatus(next);
          setUnavailable(false);
          const key = JSON.stringify([
            scope,
            path,
            next.projection?.records,
            next.providers?.map((provider) => [
              provider.jobId,
              provider.lastCreamyAt,
              provider.lastFullSyncAt,
            ]),
          ]);
          if (
            next.projection?.status === "ready" &&
            (next.projection.records || 0) > 0 &&
            refreshed.current !== key
          ) {
            refreshed.current = key;
            refreshWorkProjectionSurface(router);
          }
        }
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      }
      if (!controller.signal.aborted) {
        if (++polls < 30) timer = setTimeout(poll, 5000);
        else setExhausted(true);
      }
    };
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
    })
      .then((response) => {
        if (!response.ok && !controller.signal.aborted) setAdmissionFailed(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAdmissionFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) void poll();
      });
    return () => {
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [scope, path, router, attempt]);
  const providers = status?.providers || [];
  const hasData = status?.projection?.status === "ready" && (status.projection.records || 0) > 0;
  const full =
    providers.length > 0 &&
    providers.every(
      (provider) =>
        provider.state === "healthy" && provider.lastFullSyncAt && provider.coverage !== "bounded"
    );
  const needsAttention = providers.some((provider) =>
    [
      "authorization_required",
      "adapter_required",
      "error",
      "unavailable",
      "needs_reauth",
      "not_configured",
    ].includes(provider.state)
  );
  if (hasData && full && !unavailable && !admissionFailed && !needsAttention) return null;
  const hostPending = providers.some((provider) => provider.state === "awaiting_host_data");
  const projectionUnavailable =
    status?.projection && !["ready", "loading"].includes(status.projection.status);
  const label = projectionUnavailable
    ? "Workspace data temporarily unavailable"
    : unavailable || admissionFailed
      ? "Data connection temporarily unavailable"
      : hasData
        ? needsAttention
          ? "Your data is available · Sync needs attention"
          : hostPending
            ? "Your data is available · Host sync pending"
            : providers.length
              ? "Your first data is ready · Background sync continues"
              : "Your data is available"
        : hostPending
          ? "Waiting for data from your connected host"
          : needsAttention
            ? "A connection needs attention"
            : status && providers.length === 0
              ? "Connect your host to bring in your work"
              : full
                ? "No records in this view yet"
                : exhausted
                  ? "Your data is taking longer than expected"
                  : "Preparing your first data";
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b bg-muted/30 px-5 py-2 text-xs text-muted-foreground"
    >
      <span>{label}</span>
      <div className="flex shrink-0 items-center gap-3">
        {(unavailable || admissionFailed || exhausted || projectionUnavailable) && (
          <button
            type="button"
            className="font-medium text-foreground hover:underline"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Check again
          </button>
        )}
        <Link
          href="/workspace/ecosystem"
          className="shrink-0 font-medium text-foreground hover:underline"
        >
          Connections
        </Link>
      </div>
    </div>
  );
}
