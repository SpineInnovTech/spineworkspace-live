"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";

export const SPINE_RUNTIME_SYNC_EVENT = "spine:runtime-sync" as const;
export const SPINE_RUNTIME_SYNC_CHANNEL = "spine-runtime-sync" as const;

interface RuntimeSyncResponse {
  status?: "connected" | "degraded";
  generatedAt?: string;
  gateway?: {
    connected?: boolean;
    commit?: string | null;
    status?: string;
  };
  marketplace?: {
    counts?: {
      external?: number;
      internal?: number;
      domainSkills?: number;
    };
  };
  sync?: {
    revision?: string;
    syncedAt?: string;
  };
}

export function notifyConsoleRuntimeChanged(reason = "mutation"): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(SPINE_RUNTIME_SYNC_EVENT, { detail: { reason } }));
  } catch {
    // Ignore non-DOM environments.
  }
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(SPINE_RUNTIME_SYNC_CHANNEL);
      channel.postMessage({ type: SPINE_RUNTIME_SYNC_EVENT, reason, at: Date.now() });
      channel.close();
    }
  } catch {
    // Ignore restricted channel environments.
  }
}

export function RuntimeSyncPill() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const scope = useBoardScope();
  const [syncing, setSyncing] = useState(false);
  const [state, setState] = useState<{
    connected: boolean;
    commit: string | null;
    revision: string | null;
    syncedAt: string | null;
    external: number | null;
    internal: number | null;
  }>({
    connected: false,
    commit: null,
    revision: null,
    syncedAt: null,
    external: null,
    internal: null,
  });

  const routerRef = useRef(router);
  routerRef.current = router;
  const lastPathnameRef = useRef(pathname);
  const lastRevisionRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  const runSync = useCallback(
    async (trigger: string, signal?: AbortSignal) => {
      if (inFlightRef.current && trigger !== "manual") return;
      inFlightRef.current = true;
      setSyncing(true);
      try {
        const headers: Record<string, string> = { Accept: "application/json" };
        if (scope) headers[BOARD_SCOPE_HEADER] = scope;
        const response = await fetch(`/api/v1/platform/runtime?sync=${encodeURIComponent(trigger)}`, {
          headers,
          credentials: "same-origin",
          cache: "no-store",
          signal,
        });
        if (!response.ok) return;
        const payload = (await response.json().catch(() => null)) as RuntimeSyncResponse | null;
        if (!payload || signal?.aborted) return;

        const nextRevision = payload.sync?.revision ?? null;
        const previousRevision = lastRevisionRef.current;
        if (nextRevision) {
          lastRevisionRef.current = nextRevision;
        }

        setState({
          connected: Boolean(payload.gateway?.connected ?? payload.status === "connected"),
          commit: payload.gateway?.commit ?? null,
          revision: nextRevision,
          syncedAt: payload.sync?.syncedAt ?? payload.generatedAt ?? null,
          external: typeof payload.marketplace?.counts?.external === "number" ? payload.marketplace.counts.external : null,
          internal: typeof payload.marketplace?.counts?.internal === "number" ? payload.marketplace.counts.internal : null,
        });

        if (trigger === "manual" || (previousRevision && nextRevision && previousRevision !== nextRevision)) {
          routerRef.current.refresh();
        }
      } catch {
        // Keep last synchronized state without disrupting the console.
      } finally {
        inFlightRef.current = false;
        if (!signal?.aborted) setSyncing(false);
      }
    },
    [scope]
  );

  useEffect(() => {
    const controller = new AbortController();
    void runSync("mount", controller.signal);

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void runSync("focus");
      }
    };
    const onOnline = () => void runSync("online");
    const onRuntimeEvent = () => void runSync("mutation");

    window.addEventListener("focus", onVisible);
    window.addEventListener("online", onOnline);
    window.addEventListener(SPINE_RUNTIME_SYNC_EVENT, onRuntimeEvent);
    document.addEventListener("visibilitychange", onVisible);

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(SPINE_RUNTIME_SYNC_CHANNEL);
        channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
          if (event.data?.type === SPINE_RUNTIME_SYNC_EVENT) {
            void runSync("broadcast");
          }
        };
      }
    } catch {
      channel = null;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void runSync("poll");
      }
    }, 30_000);

    return () => {
      controller.abort();
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("online", onOnline);
      window.removeEventListener(SPINE_RUNTIME_SYNC_EVENT, onRuntimeEvent);
      document.removeEventListener("visibilitychange", onVisible);
      try {
        channel?.close();
      } catch {
        // Ignore channel close errors.
      }
      window.clearInterval(timer);
    };
  }, [runSync]);

  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    void runSync("navigation");
  }, [pathname, runSync]);

  const shortCommit = state.commit ? state.commit.slice(0, 7) : null;
  const label = syncing
    ? "Syncing…"
    : state.connected
      ? `Synced${shortCommit ? ` · ${shortCommit}` : ""}`
      : state.revision
        ? "Sync degraded"
        : "Sync backend";
  const tooltip = state.revision
    ? `Backend sync ${state.revision}${state.external !== null && state.internal !== null ? ` · Marketplace ${state.external} ext / ${state.internal} int` : ""}${state.syncedAt ? ` · ${state.syncedAt}` : ""}`
    : "Synchronize console with live backend state";

  return (
    <button
      type="button"
      onClick={() => void runSync("manual")}
      title={tooltip}
      aria-label="Synchronize backend runtime state"
      className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted/70"
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          state.connected ? "bg-success" : state.revision ? "bg-warning" : "bg-muted-foreground/50"
        }`}
      />
      <span>{label}</span>
      <RefreshCw className={`size-3 text-muted-foreground ${syncing ? "animate-spin" : ""}`} aria-hidden="true" />
    </button>
  );
}
