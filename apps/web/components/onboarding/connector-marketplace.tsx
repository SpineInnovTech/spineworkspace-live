"use client";

import { useState } from "react";
import useSWR from "swr";
import type { MarketplaceRow, MarketplaceRowState } from "@/lib/connectors/connect-marketplace";

type MarketplaceResponse = {
  rows: MarketplaceRow[];
  hostEvidence: "observed" | "unavailable";
  isAdmin: boolean;
};

const MARKETPLACE_URL = "/api/marketplace/connectors";

async function fetchMarketplace(url: string): Promise<MarketplaceResponse> {
  const res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (res.status === 401) throw new Error("sign_in_required");
  if (!res.ok) throw new Error("marketplace_unavailable");
  return (await res.json()) as MarketplaceResponse;
}

const STATE_LABEL: Record<MarketplaceRowState, string> = {
  healthy: "Healthy",
  expired: "Expired",
  revoked: "Revoked",
  available: "Not connected",
  host: "Connected through host",
  not_installed: "Not installed",
  unavailable: "Status unavailable",
};

const STATE_DOT: Record<MarketplaceRowState, string> = {
  healthy: "bg-primary",
  expired: "bg-destructive",
  revoked: "bg-destructive",
  available: "bg-muted-foreground/40",
  host: "bg-primary",
  not_installed: "bg-muted-foreground/40",
  unavailable: "bg-muted-foreground/40",
};

export function ConnectorMarketplace({ returnTo }: { returnTo: string }) {
  const { data, error, isLoading, mutate } = useSWR(MARKETPLACE_URL, fetchMarketplace, {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });
  const [pending, setPending] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function connect(connector: string) {
    setPending(connector);
    setActionError(null);
    try {
      const res = await fetch("/api/connections/vercel-connect/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connector, returnTo }),
      });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!body.url) {
        setActionError(body.error ?? "Could not start authorization.");
        return;
      }
      if (window.self !== window.top) window.open(body.url, "_blank", "noopener,noreferrer");
      else window.location.href = body.url;
    } catch {
      setActionError("Could not start authorization.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">Connectors</h3>
        <button
          type="button"
          onClick={() => void mutate()}
          className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Refresh status
        </button>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground" role="status">
          Checking your connections…
        </p>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error.message === "sign_in_required"
            ? "Sign in to see and connect your connectors."
            : "Connector status is unavailable right now. Nothing has been connected or changed."}
        </p>
      )}

      {data && data.rows.length === 0 && (
        <p className="text-sm text-muted-foreground">No connectors are available for this workspace yet.</p>
      )}

      {data && data.rows.length > 0 && (
        <ul className="divide-y rounded-lg border" aria-label="Available connectors">
          {data.rows.map((row) => (
            <ConnectorRow
              key={row.connector}
              row={row}
              busy={pending === row.connector}
              onConnect={() => void connect(row.connector)}
            />
          ))}
        </ul>
      )}

      {data?.hostEvidence === "unavailable" && (
        <p className="text-xs text-muted-foreground">
          Host connections could not be checked, so none are shown as reusable.
        </p>
      )}
      {actionError && (
        <p className="text-sm text-destructive" role="alert">
          {actionError}
        </p>
      )}

      {data?.isAdmin && (
        <aside
          aria-label="Administrator note"
          className="rounded-lg border border-dashed px-4 py-3 text-xs leading-relaxed text-muted-foreground"
        >
          <p className="font-medium text-foreground">Administrators</p>
          <p>
            A new provider is installed once, under Vercel Integrations on the active SpineWorkspace
            team. The suspended IntegrateWise team is not used. Each user then authorizes their own
            connection here. Tokens stay in Vercel. Spine stores only the connector id, user, tenant,
            workspace, scopes, and status.
          </p>
        </aside>
      )}
    </div>
  );
}

function ConnectorRow({
  row,
  busy,
  onConnect,
}: {
  row: MarketplaceRow;
  busy: boolean;
  onConnect: () => void;
}) {
  const action = actionFor(row.state);
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm font-medium">{row.label}</span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${STATE_DOT[row.state]}`} />
            {STATE_LABEL[row.state]}
            {row.state === "host" && row.hostName ? ` · ${row.hostName}` : ""}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{row.purpose}</p>
        <p className="font-mono text-xs text-muted-foreground">
          {row.scopes ? `Scopes: ${row.scopes.join(", ")}` : "Scopes: provider defaults"}
        </p>
        {row.ownedByCurrentUser && <p className="text-xs text-muted-foreground">Owner: you</p>}
      </div>
      {action && (
        <button
          type="button"
          onClick={onConnect}
          disabled={busy}
          className={
            action.primary
              ? "min-h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
              : "min-h-10 shrink-0 rounded-lg border px-4 text-sm font-medium disabled:opacity-60"
          }
        >
          {busy ? "Opening…" : action.label}
        </button>
      )}
      {row.state === "host" && (
        <span className="min-h-10 shrink-0 content-center text-sm font-medium text-muted-foreground">
          Use host connection
        </span>
      )}
    </li>
  );
}

function actionFor(state: MarketplaceRowState): { label: string; primary: boolean } | null {
  switch (state) {
    case "available":
      return { label: "Connect", primary: true };
    case "expired":
    case "revoked":
      return { label: "Reconnect", primary: true };
    default:
      return null;
  }
}
