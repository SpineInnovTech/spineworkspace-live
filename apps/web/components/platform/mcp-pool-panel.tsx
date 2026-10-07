"use client";

import { useEffect, useState } from "react";
import type { WorkbenchMcpPoolEvidence } from "@spineworkspace/contracts";

export function McpPoolPanel() {
  const [data, setData] = useState<WorkbenchMcpPoolEvidence | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "denied" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/workbench/mcp-pool", { credentials: "include" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setState("denied");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        setData((await res.json()) as WorkbenchMcpPoolEvidence);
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
    return <p className="text-sm text-muted-foreground">Loading MCP pool evidence…</p>;
  }
  if (state === "denied") {
    return <p className="text-sm text-muted-foreground">Sign in to read MCP pool bindings.</p>;
  }
  if (state === "error" || !data) {
    return (
      <p className="text-sm text-muted-foreground">
        MCP pool evidence is unavailable. Invocation requires a governed capability plan — not direct
        browser tool calls.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Read-only pool projection from Gateway. Pool healthy: {data.poolHealthy ? "yes" : "no"}.
        Generated {new Date(data.generatedAt).toLocaleString()}.
      </p>
      <section>
        <h3 className="mb-2 text-sm font-semibold">Registered services</h3>
        {data.services.length === 0 ? (
          <p className="text-sm text-muted-foreground">No services reported.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {data.services.map((s) => (
              <li key={s.id} className="px-3 py-2">
                {s.name ?? s.id}
                {s.healthy !== undefined ? ` · ${s.healthy ? "healthy" : "degraded"}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3 className="mb-2 text-sm font-semibold">Capabilities</h3>
        {data.capabilities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No capabilities registered.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {data.capabilities.map((c) => (
              <li key={`${c.serviceId ?? "pool"}-${c.capability}`} className="px-3 py-2">
                {c.capability}
                {c.serviceId ? ` · ${c.serviceId}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
