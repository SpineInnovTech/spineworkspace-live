/**
 * Technical Account Success — Accounts, Integration Health, Escalations.
 * Dashboard remains TechnicalAccountWorkbench.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Building2, Search, Siren, TriangleAlert } from "lucide-react";
import {
  HEALTH_BAND_LABELS,
  healthBadgeClass,
  useTechnicalAccounts,
  type HealthBand,
} from "./tac-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function TacAccountsView() {
  const { accounts, isLoading, refetch } = useTechnicalAccounts();
  const [search, setSearch] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);
  useEffect(() => {
    publishContext({
      route: "/workspace/work/technical-account-success/accounts",
      viewId: "accounts",
      eventType: "view.opened",
      metadata: { workState: "accounts" },
    });
  }, [publishContext]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return accounts.filter((a) => !q || a.account_name.toLowerCase().includes(q));
  }, [accounts, search]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Portfolio
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground text-pretty">Accounts</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
          Technical accounts with health band and open risk counts.
        </p>
      </header>
      <div className="relative max-w-md">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="tac-accounts-search"
          autoComplete="off"
          spellCheck={false}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search accounts…"
          aria-label="Search accounts"
          className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75">
        {isLoading && accounts.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
            Loading accounts…
          </p>
        ) : filtered.length === 0 ? (
          <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <Building2 aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-semibold text-pretty">No technical accounts in this slice</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <Building2 aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.account_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(a.open_incidents ?? 0)} incidents · {(a.adoption_blockers ?? 0)} blockers
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${healthBadgeClass(a.health_band as HealthBand)}`}
                >
                  {HEALTH_BAND_LABELS[a.health_band as HealthBand] ?? a.health_band}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TwinPlacement surface="technical-account-success" anchor="accounts" />
    </div>
  );
}

export function TacIntegrationHealthView() {
  const { accounts, isLoading, refetch } = useTechnicalAccounts();
  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);
  useEffect(() => {
    publishContext({
      route: "/workspace/work/technical-account-success/integration-health",
      viewId: "integration-health",
      eventType: "view.opened",
      metadata: { workState: "integration-health" },
    });
  }, [publishContext]);

  const ranked = useMemo(
    () =>
      accounts
        .slice()
        .sort((a, b) => (a.health_score ?? 101) - (b.health_score ?? 101)),
    [accounts]
  );

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Monitoring
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground text-pretty">Platform Health</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
          Accounts ordered by technical health score — unscored stays last.
        </p>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75">
        {isLoading && accounts.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
            Loading platform health…
          </p>
        ) : ranked.length === 0 ? (
          <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <Activity aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-semibold text-pretty">No integration health records</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {ranked.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <Activity aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.account_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Score {a.health_score ?? "unscored"}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${healthBadgeClass(a.health_band as HealthBand)}`}
                >
                  {HEALTH_BAND_LABELS[a.health_band as HealthBand] ?? a.health_band}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TwinPlacement surface="technical-account-success" anchor="integration-health" />
    </div>
  );
}

export function TacEscalationsView() {
  const { accounts, isLoading, refetch } = useTechnicalAccounts();
  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);
  useEffect(() => {
    publishContext({
      route: "/workspace/work/technical-account-success/escalations",
      viewId: "escalations",
      eventType: "view.opened",
      metadata: { workState: "escalations" },
    });
  }, [publishContext]);

  const escalated = useMemo(
    () =>
      accounts.filter(
        (a) =>
          a.health_band === "RED" ||
          (a.open_incidents ?? 0) > 0 ||
          (a.adoption_blockers ?? 0) > 0
      ),
    [accounts]
  );

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Escalations
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground text-pretty">Technical escalations</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
          At-risk accounts and those with open incidents or adoption blockers.
        </p>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75">
        {isLoading && accounts.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
            Loading escalations…
          </p>
        ) : escalated.length === 0 ? (
          <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <Siren aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-semibold text-pretty">No open escalations</p>
            <p className="text-sm text-muted-foreground text-pretty">
              Empty means no RED band, incidents, or blockers in this slice.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {escalated.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <TriangleAlert aria-hidden="true" className="h-4 w-4 shrink-0 text-destructive" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.account_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(a.open_incidents ?? 0)} incidents · {(a.adoption_blockers ?? 0)} blockers
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${healthBadgeClass(a.health_band as HealthBand)}`}
                >
                  {HEALTH_BAND_LABELS[a.health_band as HealthBand] ?? a.health_band}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TwinPlacement surface="technical-account-success" anchor="escalations" />
    </div>
  );
}
