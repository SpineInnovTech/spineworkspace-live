"use client";

/**
 * Authorized host estate on My Work.
 * Reads the governed self-report. Does not scan the machine and does not
 * invent hosts when none have reported.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Plug } from "lucide-react";

interface ReportedHost {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
}

type PanelState = "loading" | "unavailable" | "ready";

export function HostEstatePanel() {
  const [state, setState] = useState<PanelState>("loading");
  const [hosts, setHosts] = useState<ReportedHost[]>([]);

  useEffect(() => {
    let cancelled = false;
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
  }, []);

  return (
    <details
      aria-label="Host estate"
      className="group rounded-xl border border-border bg-card"
    >
      <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <Plug aria-hidden="true" className="size-4 shrink-0 text-primary" />
        <span className="font-medium text-foreground">Reported hosts</span>
        <span className="ml-auto text-xs text-slate-600 dark:text-slate-400" role="status">
          {state === "loading" ? "Checking…" : state === "unavailable" ? "Status unavailable" : `${hosts.length} ${hosts.length === 1 ? "host" : "hosts"} reported`}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-slate-600 dark:text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="space-y-3 border-t border-border px-4 py-4">
      {state === "loading" ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">Checking reported host estate…</p>
      ) : null}
      {state === "unavailable" ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Host estate is not available for this session.
        </p>
      ) : null}
      {state === "ready" && hosts.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          No hosts have reported yet. You can keep working here.
        </p>
      ) : null}
      {state === "ready" && hosts.length > 0 ? (
        <ul className="space-y-2">
          {hosts.map((host) => (
            <li key={host.id} className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium text-foreground">{host.id}</span>
              <span className="shrink-0 text-xs capitalize text-slate-600 dark:text-slate-400">
                {host.kind} · {host.status === "discovered" ? "reported" : host.status}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
        <Link href="/platform/ecosystem" className="inline-flex min-h-9 items-center rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Manage connected tools
        </Link>
      </div>
    </details>
  );
}
