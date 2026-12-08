"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { Banner, Button, Input, Panel, StatusPill } from "@spineworkspace/design-system";
import type { ComposioToolkit } from "@spineworkspace/connectors/composio-toolkits";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

/**
 * Apps a person connects for themselves through Composio (ADR-2026-11-15-01).
 *
 * The connection record is the workspace's managed-connection intent; Composio
 * holds the provider credential. Connect sends the browser to Composio's Connect
 * Link and the person returns here, where the status is read back from the Gateway.
 */
const PATH = "/api/v1/integration-manager/composio";
const PAGE = 24;

export interface ComposioAccount {
  id: string;
  providerId: string;
  version: number;
  enabled: boolean;
  updatedAt: string;
  state:
    | "authorized"
    | "not_connected"
    | "reauthorization_required"
    | "disabled"
    | "unavailable"
    | "configuration_required";
  /** A disabled app's removal: running, unfinished (retry it) or confirmed by the platform. */
  revocation?: "pending" | "incomplete" | "revoked" | null;
}
const STATE: Record<ComposioAccount["state"], { label: string; tone: "success" | "warning" | "danger" | "neutral" }> = {
  authorized: { label: "Connected", tone: "success" },
  not_connected: { label: "Sign-in not finished", tone: "warning" },
  reauthorization_required: { label: "Sign in again", tone: "danger" },
  disabled: { label: "Removed from Spine", tone: "neutral" },
  unavailable: { label: "Could not be checked", tone: "warning" },
  configuration_required: { label: "App setup changed", tone: "warning" },
};

async function request(scope: string, suffix = "", body?: unknown) {
  const response = await fetch(`${PATH}${suffix}`, {
    method: body === undefined ? "GET" : "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
    headers: {
      [BOARD_SCOPE_HEADER]: scope,
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok)
    throw new Error(typeof data.error === "string" ? data.error : "Your connections could not be checked.");
  return data;
}

export function ComposioApps({ scope, canConnect, initialQuery = "" }: { scope: string; canConnect: boolean; initialQuery?: string }) {
  const [catalog, setCatalog] = useState<readonly ComposioToolkit[] | null>(null);
  const [query, setQuery] = useState(initialQuery);
  const [exact, setExact] = useState(Boolean(initialQuery));
  const [tier, setTier] = useState<"all" | ComposioToolkit["tier"]>("all");
  const [limit, setLimit] = useState(PAGE);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const accounts = useSWR<{ accounts: ComposioAccount[] }>(
    canConnect ? ["composio-accounts", scope] : null,
    () => request(scope) as Promise<{ accounts: ComposioAccount[] }>,
    { shouldRetryOnError: false, revalidateOnFocus: true }
  );

  useEffect(() => {
    let live = true;
    // ~1,500 toolkits: loaded only when this view opens.
    import("@spineworkspace/connectors/composio-toolkits").then((module) => {
      if (live) setCatalog(module.COMPOSIO_TOOLKITS);
    });
    return () => {
      live = false;
    };
  }, []);

  const byId = useMemo(() => new Map((catalog ?? []).map((item) => [item.slug, item])), [catalog]);
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (catalog ?? []).filter(
      (item) =>
        (tier === "all" || item.tier === tier) &&
        (exact ? item.slug === initialQuery : !needle ||
          item.name.toLowerCase().includes(needle) ||
          item.slug.includes(needle) ||
          item.categories.some((category) => category.includes(needle)))
    );
  }, [catalog, query, tier, exact, initialQuery]);

  async function connect(slug: string) {
    if (!canConnect || pending) return;
    setPending(slug);
    setNotice(null);
    try {
      const data = await request(scope, `/${slug}/authorize`, {});
      if (typeof data.redirectUrl !== "string" || !data.redirectUrl.startsWith("https://"))
        throw new Error("The connection link was not valid.");
      window.location.assign(data.redirectUrl);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The connection could not be started.");
      setPending(null);
    }
  }

  async function remove(account: ComposioAccount) {
    if (pending) return;
    setPending(account.providerId);
    setNotice(null);
    try {
      // Spine closes first, then Composio revokes at the provider and removes the account.
      const result = (await request(scope, `/${account.providerId}/revoke`, { version: account.version })) as {
        provider?: string;
      } | null;
      await accounts.mutate();
      setNotice(
        result?.provider === "reported_by_composio"
          ? "Removed. Spine can no longer use this app, Composio no longer holds it, and Composio reports the provider access revoked."
          : "Removed from Spine and Composio. Revocation at the provider is not confirmed: remove the app's access in its own security settings to be sure."
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The connection could not be removed.");
      // The platform may already have closed Spine and moved the version: read it again so the
      // next attempt uses the current version and an unfinished removal can be retried.
      await accounts.mutate();
    } finally {
      setPending(null);
    }
  }

  const mine = accounts.data?.accounts ?? [];
  return (
    <section className="space-y-4" aria-label="Connect apps">
      <div>
        <h2 className="text-base font-semibold">Connect apps</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {catalog ? `${catalog.length.toLocaleString()} apps` : "Apps"} you can connect for
          yourself. One-click apps use a managed sign-in; the others ask for your own API key.
          Composio holds the credential; Spine records the connection and governs every use.
        </p>
      </div>

      {notice ? (
        <Banner variant="warning" title="Connection not started">
          {notice}
        </Banner>
      ) : null}

      <Panel title="Your app connections" description="Read back from the platform each time you open this view">
        {!canConnect ? (
          <p className="text-sm leading-6 text-muted-foreground">Guests cannot connect apps.</p>
        ) : accounts.error ? (
          <p role="status" className="text-sm leading-6 text-muted-foreground">
            {accounts.error.message}
          </p>
        ) : !accounts.data ? (
          <p className="text-sm leading-6 text-muted-foreground">Checking your connections…</p>
        ) : mine.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">You have not connected an app yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {mine.map((account) => (
              <li key={account.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {byId.get(account.providerId)?.name ?? account.providerId}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Updated {new Date(account.updatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill tone={STATE[account.state].tone}>{STATE[account.state].label}</StatusPill>
                  {account.enabled && account.state !== "authorized" ? (
                    <Button size="sm" variant="outline" disabled={!!pending} onClick={() => connect(account.providerId)}>
                      Sign in
                    </Button>
                  ) : null}
                  {account.enabled || account.revocation === "incomplete" ? (
                    <Button size="sm" variant="ghost" disabled={!!pending} onClick={() => remove(account)}>
                      {account.enabled ? "Remove" : "Retry removal"}
                    </Button>
                  ) : null}
                  {account.revocation === "pending" ? (
                    <span className="text-xs text-muted-foreground">Removal running</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Search apps"
          placeholder="Search apps, e.g. Gmail, Slack, CRM"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setExact(false);
            setLimit(PAGE);
          }}
          className="max-w-sm"
        />
        {exact ? <Button size="sm" variant="ghost" onClick={() => { setExact(false); setQuery(""); setTier("all"); }}>Show all apps</Button> : null}
        {(
          [
            ["all", "All"],
            ["managed", "One-click"],
            ["user-credential", "Your API key"],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={tier === id ? "default" : "ghost"}
            aria-pressed={tier === id}
            onClick={() => {
              setTier(id);
              setLimit(PAGE);
            }}
          >
            {label}
          </Button>
        ))}
      </div>

      {!catalog ? (
        <p className="text-sm leading-6 text-muted-foreground">Loading apps…</p>
      ) : matches.length === 0 ? (
        <p className="text-sm leading-6 text-muted-foreground">{exact ? `No app matches the requested catalog entry: ${initialQuery}.` : `No app matches “${query}”.`}</p>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Apps">
            {matches.slice(0, limit).map((item) => {
              const account = mine.find((entry) => entry.providerId === item.slug && entry.enabled);
              return (
                <li key={item.slug} className="flex flex-col justify-between gap-3 rounded-md border border-border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.tier === "managed" ? "One-click sign-in" : "Uses your own API key"}
                      {item.tools ? ` · ${item.tools} actions` : ""}
                      {item.categories[0] ? ` · ${item.categories[0].replace(/-/g, " ")}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    {account ? (
                      <StatusPill tone={STATE[account.state].tone}>{STATE[account.state].label}</StatusPill>
                    ) : (
                      <span />
                    )}
                    <Button
                      size="sm"
                      variant={account?.state === "authorized" ? "ghost" : "outline"}
                      disabled={!canConnect || !!pending}
                      onClick={() => connect(item.slug)}
                    >
                      {pending === item.slug ? "Opening…" : account?.state === "authorized" ? "Reconnect" : "Connect"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          {matches.length > limit ? (
            <Button variant="outline" onClick={() => setLimit(limit + PAGE * 2)}>
              Show more ({(matches.length - limit).toLocaleString()} left)
            </Button>
          ) : null}
        </>
      )}
    </section>
  );
}
