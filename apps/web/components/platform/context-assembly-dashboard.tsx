"use client";

import { useEffect, useState } from "react";
import { parseContextAssemblyDashboard, type ContextAssemblyDashboard } from "@spineworkspace/context-contracts";

type LoadState = "loading" | "ready" | "denied" | "error" | "invalid";

export function ContextAssemblyDashboard() {
  const [data, setData] = useState<ContextAssemblyDashboard | null>(null);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/platform/api/v1/context:traces", {
      method: "POST",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: "{}",
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          setState("denied");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        const payload: unknown = await res.json();
        const tenantId =
          payload && typeof payload === "object" && !Array.isArray(payload)
            ? (payload as { tenantId?: unknown }).tenantId
            : undefined;
        if (typeof tenantId !== "string") {
          setState("invalid");
          return;
        }
        const parsed = parseContextAssemblyDashboard(payload, tenantId);
        if (!parsed) {
          setState("invalid");
          return;
        }
        setData(parsed);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading") {
    return <p className="text-sm text-muted-foreground">Loading context assembly traces…</p>;
  }
  if (state === "denied") {
    return (
      <p className="text-sm text-muted-foreground">
        Platform read is required to view context assembly traces. No health metrics were substituted.
      </p>
    );
  }
  if (state === "error") {
    return (
      <p className="text-sm text-muted-foreground">
        Context assembly traces are unavailable. No health metrics were substituted.
      </p>
    );
  }
  if (state === "invalid" || !data) {
    return (
      <p className="text-sm text-muted-foreground">
        Context assembly traces did not match this tenant. Nothing was rendered from another tenant.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Tenant-scoped assembly evidence from Gateway. Traces are derived, not source truth.
      </p>
      <section>
        <h3 className="mb-2 text-sm font-semibold">Assembly runs</h3>
        {data.traces.length === 0 ? (
          <p className="text-sm text-muted-foreground">No context assembly traces for this tenant.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {data.traces.map((trace) => (
              <li key={trace.fetchRunId} className="space-y-1 px-3 py-2">
                <p>
                  {trace.status} · {trace.latencyMs} ms · {trace.startedAt} · config {trace.configAuthority}
                  {trace.configSha ? ` · ${trace.configSha.slice(0, 12)}` : " · unpinned"}
                </p>
                {trace.exclusions.length > 0 ? (
                  <p className="text-muted-foreground">Exclusions: {trace.exclusions.join(", ")}</p>
                ) : null}
                {trace.missReason ? (
                  <p className="text-muted-foreground">Miss: {trace.missReason}</p>
                ) : null}
                {trace.authFailure ? (
                  <p className="text-muted-foreground">Auth failure: {trace.authFailure}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3 className="mb-2 text-sm font-semibold">Invalidation events</h3>
        {data.invalidations.length === 0 ? (
          <p className="text-sm text-muted-foreground">No invalidation events for this tenant.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {data.invalidations.map((event) => (
              <li key={event.eventId} className="px-3 py-2">
                {event.cause}
                {event.workId ? ` · work ${event.workId}` : ""}
                {event.entityId ? ` · entity ${event.entityId}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
