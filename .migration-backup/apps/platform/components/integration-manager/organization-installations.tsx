"use client";

import { useState } from "react";
import useSWR from "swr";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system";

import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import {
  ORGANIZATION_INSTALLATIONS_ROUTE,
  type ConsoleOrganizationInstallation,
  type InstallationAction,
} from "@/lib/organization-installations";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export class InstallationRequestError extends Error {
  constructor(message: string, readonly status: number, readonly code: string) {
    super(message);
  }
}

async function call<T>(scope: string, path = "", method: "GET" | "POST" = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${ORGANIZATION_INSTALLATIONS_ROUTE}${path}`, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
    headers: { [BOARD_SCOPE_HEADER]: scope, ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = (await response.json().catch(() => null)) as ({ error?: string; code?: string } & T) | null;
  if (!response.ok) {
    throw new InstallationRequestError(result?.error || "Organization installations are unavailable.",
      response.status, result?.code || "unavailable");
  }
  return result as T;
}

/** Providers a workspace can bind as an organization; one entry per provider key. */
const PROVIDERS = [
  {
    key: "github",
    label: "GitHub",
    reads: "Repositories, issues and pull requests in the repositories the organization installed the app on.",
  },
] as const;

const RUN_FAILURES: Record<string, string> = {
  provider_unauthorized: "GitHub refused the installation's access. Check that the app is still installed on the organization.",
  provider_unavailable: "GitHub was unavailable. The next sweep retries automatically.",
  installation_mismatch: "Vercel Connect returned a different installation than the one bound here.",
  provider_not_supported: "This provider is not supported by the sync runtime.",
  invalid_cursor: "The sync position was rejected. The next run starts again from the beginning.",
  runner_error: "The sync runtime stopped unexpectedly. The next sweep retries automatically.",
};

export function installationState(installation: ConsoleOrganizationInstallation): { tone: Tone; label: string } {
  if (!installation.enabled) return { tone: "neutral", label: "Paused" };
  switch (installation.lastRun.status) {
    case "completed":
      return installation.syncRequestedAt ? { tone: "info", label: "Sync requested" } : { tone: "success", label: "Synced" };
    case "running":
      return { tone: "info", label: "Syncing" };
    case "yielded":
      return { tone: "info", label: "Sync continuing" };
    case "failed":
      return { tone: "danger", label: "Last sync failed" };
    default:
      return { tone: "info", label: "Waiting for first sync" };
  }
}

function when(value: string | null): string {
  if (!value) return "never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "unknown" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function OrganizationInstallations({ scope, canAdminister }: { scope: string; canAdminister: boolean }) {
  const key = scope ? ["organization-installations", scope] : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR(key, () =>
    call<{ installations: ConsoleOrganizationInstallation[] }>(scope), { revalidateOnFocus: false });
  const [pending, setPending] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const loadError = error as InstallationRequestError | undefined;

  async function run(label: string, path: string, body?: unknown) {
    setPending(label);
    setActionError(null);
    try {
      await call(scope, path, "POST", body);
      await mutate();
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : "The installation could not be changed.");
      await mutate().catch(() => undefined);
    } finally {
      setPending(null);
    }
  }

  const act = (installation: ConsoleOrganizationInstallation, action: InstallationAction) =>
    run(`${installation.id}:${action}`, `/${installation.id}/${action}`);

  return (
    <Panel
      title="Organization installations"
      description="Apps installed on your organization and bound to this workspace. Vercel Connect holds the credential; Spine keeps only the reference and the sync state."
      actions={
        <Button variant="outline" size="sm" onClick={() => void mutate().catch(() => undefined)} disabled={isValidating}
          aria-label="Refresh organization installations">
          Refresh
        </Button>
      }
    >
      <div className="space-y-3">
        {loadError ? (
          <Banner variant={loadError.status === 403 ? "destructive" : "warning"}
            title={loadError.status === 401 ? "Session expired" : "Installations unavailable"}>
            {loadError.message}
          </Banner>
        ) : null}
        {actionError ? <Banner variant="warning" title="Not changed">{actionError}</Banner> : null}
        {isLoading && !data ? <p role="status" className="text-sm text-muted-foreground">Loading organization installations…</p> : null}
        {data && !loadError ? (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {PROVIDERS.map((provider) => {
              const installation = data.installations.find((item) => item.providerKey === provider.key);
              const state = installation ? installationState(installation) : { tone: "neutral" as Tone, label: "Not bound" };
              return (
                <li key={provider.key} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{provider.label}</span>
                      <StatusPill tone={state.tone}>{state.label}</StatusPill>
                      {installation?.accountLogin ? (
                        <span className="text-xs text-muted-foreground">{installation.accountLogin}</span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">{provider.reads}</p>
                    {installation ? (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                        <dt>Last run</dt>
                        <dd>{when(installation.lastRun.at)}</dd>
                        <dt>Last complete sync</dt>
                        <dd>{when(installation.lastRun.completedAt)}</dd>
                        <dt>Bound</dt>
                        <dd>{when(installation.createdAt)}{installation.boundByViewer ? " by you" : ""}</dd>
                      </dl>
                    ) : null}
                    {installation?.enabled && installation.lastRun.status === "failed" && installation.lastRun.error ? (
                      <p className="text-xs text-destructive">
                        {RUN_FAILURES[installation.lastRun.error] ?? "The last sync did not finish. The next sweep retries automatically."}
                      </p>
                    ) : null}
                  </div>
                  {canAdminister ? (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {!installation ? (
                        <Button size="sm" disabled={pending !== null}
                          onClick={() => void run(`bind:${provider.key}`, "", { providerKey: provider.key })}>
                          {pending === `bind:${provider.key}` ? "Binding…" : `Bind ${provider.label}`}
                        </Button>
                      ) : installation.enabled ? (
                        <>
                          <Button size="sm" variant="outline" disabled={pending !== null || installation.syncRequestedAt !== null}
                            onClick={() => void act(installation, "sync")}>
                            {pending === `${installation.id}:sync` ? "Requesting…" : installation.syncRequestedAt ? "Sync requested" : "Sync now"}
                          </Button>
                          <Button size="sm" variant="outline" disabled={pending !== null}
                            onClick={() => void act(installation, "disable")}>
                            {pending === `${installation.id}:disable` ? "Pausing…" : "Pause"}
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" disabled={pending !== null} onClick={() => void act(installation, "enable")}>
                          {pending === `${installation.id}:enable` ? "Resuming…" : "Resume"}
                        </Button>
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
        {data && !loadError && !canAdminister ? (
          <p className="text-xs text-muted-foreground">Workspace owners and admins can bind, pause and sync organization installations.</p>
        ) : null}
      </div>
    </Panel>
  );
}
