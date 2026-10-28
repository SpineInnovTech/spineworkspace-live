"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { refreshWorkProjectionSurface } from "@/lib/workbench/governed-capability-flow";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
const providerStates = new Set([
  "healthy",
  "syncing",
  "started",
  "pending",
  "awaiting_host_data",
  "authorization_required",
  "adapter_required",
  "error",
  "unavailable",
  "needs_reauth",
  "not_configured",
]);
function readStatus(value: unknown): Status | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  if (
    !Array.isArray(raw.providers) ||
    !raw.providers.every((provider) => {
      if (!provider || typeof provider !== "object" || Array.isArray(provider)) return false;
      const row = provider as Record<string, unknown>;
      return (
        providerStates.has(String(row.state)) &&
        ["jobId", "lastCreamyAt", "lastFullSyncAt", "coverage"].every(
          (key) => row[key] === undefined || typeof row[key] === "string"
        )
      );
    })
  )
    return null;
  if (!raw.projection || typeof raw.projection !== "object" || Array.isArray(raw.projection))
    return null;
  const projection = raw.projection as Record<string, unknown>;
  if (!["ready", "loading", "forbidden", "unavailable"].includes(String(projection.status)))
    return null;
  if (
    projection.status === "ready" &&
    (typeof projection.records !== "number" ||
      !Number.isSafeInteger(projection.records) ||
      projection.records < 0)
  )
    return null;
  return value as Status;
}
/** Runs for first entry and returning users. Server admission owns deduplication. */
export function WorkspaceInitialData({ scope }: { scope: string }) {
  const path = usePathname();
  const query = useSearchParams()?.toString() ?? "";
  const destination = `${path || "/workspace/my-work"}${query ? `?${query}` : ""}`;
  const router = useRouter();
  const refreshed = useRef<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [admissionFailed, setAdmissionFailed] = useState(false);
  const [accessError, setAccessError] = useState<401 | 403 | null>(null);
  const [exhausted, setExhausted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    setStatus(null);
    setUnavailable(false);
    setAdmissionFailed(false);
    setAccessError(null);
    setExhausted(false);
    const url = `/api/onboarding/hydrate?next=${encodeURIComponent(destination)}`;
    const poll = async () => {
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
        });
        if (response.status === 401 || response.status === 403) {
          if (!controller.signal.aborted) {
            setStatus(null);
            setAccessError(response.status);
          }
          return;
        }
        if (!response.ok) throw new Error("unavailable");
        const next = readStatus(await response.json());
        if (!next) throw new Error("invalid_status");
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
        if (!controller.signal.aborted) {
          setStatus(null);
          setUnavailable(true);
        }
      }
      if (!controller.signal.aborted) {
        if (++polls < 30) timer = setTimeout(poll, 5000);
        else setExhausted(true);
      }
    };
    let admissionDenied = false;
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
    })
      .then((response) => {
        if (controller.signal.aborted) return;
        if (response.status === 401 || response.status === 403) {
          admissionDenied = true;
          setAccessError(response.status);
        } else if (!response.ok) setAdmissionFailed(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAdmissionFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted && !admissionDenied) void poll();
      });
    return () => {
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [scope, path, destination, router, attempt]);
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
  if (hasData && full && !unavailable && !admissionFailed && !accessError && !needsAttention)
    return null;
  const hostPending = providers.some((provider) => provider.state === "awaiting_host_data");
  const projectionUnavailable =
    status?.projection && !["ready", "loading"].includes(status.projection.status);
  const label =
    accessError === 401
      ? "Sign in again to load your workspace data"
      : accessError === 403 || status?.projection?.status === "forbidden"
        ? "You don't have access to this workspace data"
        : projectionUnavailable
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
      className="flex min-w-0 flex-col items-start gap-2 border-b bg-muted/30 px-5 py-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3"
    >
      <span className="min-w-0 break-words">{label}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        {(unavailable || admissionFailed || exhausted || projectionUnavailable || accessError) && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center font-medium text-foreground hover:underline"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Check again
          </button>
        )}
        {(accessError || status?.projection?.status === "forbidden") && (
          <Link
            href={`/login?${new URLSearchParams({ next: destination })}`}
            className="inline-flex min-h-11 items-center font-medium text-foreground hover:underline"
          >
            Sign in again
          </Link>
        )}
        <Link
          href="/workspace/ecosystem"
          className="inline-flex min-h-11 items-center font-medium text-foreground hover:underline"
        >
          Connections
        </Link>
      </div>
    </div>
  );
}
