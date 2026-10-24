"use client";

/**
 * Authorized host estate on My Work.
 * Reads the governed self-report. Does not scan the machine and does not
 * invent hosts when none have reported.
 */

import { useEffect, useState } from "react";
import { Plug } from "lucide-react";

interface ReportedHost {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
}

type PanelState = "loading" | "unavailable" | "ready";

export function HostEstatePanel() {
  const [state, setState] = useState<PanelState>("loading");
  const [refresh, setRefresh] = useState(0);
  const [hosts, setHosts] = useState<ReportedHost[]>([]);

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    void fetch("/api/onboarding/host-discovery", { method: "GET" })
      .then(async (response) => {
        if (!response.ok) {
          if (!cancelled) setState("unavailable");
          return;
        }
        const body = (await response.json()) as { hosts?: ReportedHost[] };
        if (cancelled) return;
        setHosts(Array.isArray(body.hosts) ? body.hosts : []);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  return (
    <section
      aria-label="Host estate"
      className="rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(10,37,64,0.04)]"
    >
      <header className="mb-3 flex items-center gap-2">
        <Plug aria-hidden="true" className="size-4 text-primary" />
        <h2 className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
          Connected hosts
        </h2>
      </header>
      {state === "loading" ? (
        <p className="text-sm text-muted-foreground">Checking your host connections…</p>
      ) : null}
      {state === "unavailable" ? (
        <p className="text-sm text-muted-foreground">
          Host connections are not available for this session.
        </p>
      ) : null}
      {state === "ready" && hosts.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No host connection has been verified yet. You can connect a host now or return later.
        </p>
      ) : null}
      {state === "ready" && hosts.length > 0 ? (
        <ul className="space-y-2">
          {hosts.map((host) => (
            <li key={host.id} className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium text-foreground">{host.id}</span>
              <span className="shrink-0 text-xs capitalize text-muted-foreground">
                {host.kind} · {host.status === "discovered" ? "reported" : host.status}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {state !== "loading" ? <button type="button" onClick={() => setRefresh(value => value + 1)} className="mt-3 rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">Refresh host connections</button> : null}
    </section>
  );
}
