"use client";

import useSWR from "swr";
import type { ConnectionStateResolution } from "@spineworkspace/contracts";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system";

import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import {
  CONNECTION_REGISTRY_ROUTE,
  CONNECTION_SOURCES,
  type ConsoleConnection,
  type ConsoleConnectionRegistry,
} from "@/lib/connection-registry";
import {
  DIMENSION_LABEL,
  LIFECYCLE,
  READINESS_STATE,
  reasonText,
  resolveConsoleConnection,
} from "@/lib/connection-state-presentation";

class RegistryError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function readRegistry(scope: string): Promise<ConsoleConnectionRegistry> {
  const response = await fetch(CONNECTION_REGISTRY_ROUTE, {
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  const body = (await response.json().catch(() => null)) as ({ error?: string } & ConsoleConnectionRegistry) | null;
  if (!response.ok || !body) throw new RegistryError(body?.error || "Connections are unavailable.", response.status);
  return body;
}

/** The persisted registry record (declared state), shown apart from the resolved state. */
const RECORD: Record<ConsoleConnection["status"], string> = {
  active: "Active",
  pending: "Pending",
  degraded: "Degraded",
  disabled: "Disabled",
  revoked: "Revoked",
};

const VERIFICATION: Record<ConsoleConnection["verification"], string> = {
  readback: "Confirmed from a stored readback",
  runtime: "Checked when used",
  none: "Not verified",
};

const OWNERSHIP: Record<ConsoleConnection["ownershipMode"], string> = {
  platform_managed: "Spine-managed",
  host_managed: "Host-managed",
};

const BROKER: Record<ConsoleConnection["broker"], string> = {
  composio: "Composio",
  vercel_connect: "Vercel Connect",
  nango: "Nango",
  host: "Customer host",
  legacy: "Legacy",
};

const SOURCE_LABEL: Record<(typeof CONNECTION_SOURCES)[number], string> = {
  organization_installation: "Organization installations",
  managed_intent: "Managed connections",
  tenant_connection: "Tenant connections",
  mcp_server: "MCP servers",
};

function when(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function Readiness({ readiness }: { readiness: ConnectionStateResolution["readiness"] }) {
  const verified = readiness.filter((check) => check.state === "verified").length;
  return (
    <details>
      <summary className="cursor-pointer text-xs">{verified} of {readiness.length} verified</summary>
      <ul className="mt-2 space-y-1.5">
        {readiness.map((check) => (
          <li key={check.dimension} className="text-xs" data-dimension={check.dimension}>
            <span className="font-medium">{DIMENSION_LABEL[check.dimension]}</span>{" "}
            <StatusPill tone={READINESS_STATE[check.state].tone}>{READINESS_STATE[check.state].label}</StatusPill>
            <span className="block text-muted-foreground">
              {reasonText(check.reasonCode)} · <span className="font-mono text-[11px]">{check.source ?? "—"}</span> ·{" "}
              <span className="font-mono text-[11px]">{when(check.observedAt ?? null)}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** One view of every connection in this workspace, in both ownership modes. */
export function ConnectionRegistry({ scope }: { scope: string }) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(scope ? ["connection-registry", scope] : null,
    () => readRegistry(scope), { revalidateOnFocus: false });
  const loadError = error as RegistryError | undefined;
  const unavailable = data ? CONNECTION_SOURCES.filter((source) => data.sources[source] === "unavailable") : [];
  // Resolution time for the derived states; the rows themselves come from the registry.
  const now = new Date().toISOString();

  return (
    <Panel
      title="All connections"
      description="Every connection you can see in this workspace: who owns it, whose grant it is, and how its status is known."
      actions={
        <Button variant="outline" size="sm" onClick={() => void mutate().catch(() => undefined)} disabled={isValidating}
          aria-label="Refresh all connections">
          Refresh
        </Button>
      }
    >
      <div className="space-y-3">
        {loadError ? (
          <Banner variant={loadError.status === 403 ? "destructive" : "warning"}
            title={loadError.status === 401 ? "Session expired" : "Connections unavailable"}>
            {loadError.message}
          </Banner>
        ) : null}
        {isLoading && !data ? <p role="status" className="text-sm text-muted-foreground">Loading connections…</p> : null}
        {data && !loadError && unavailable.length > 0 ? (
          <Banner variant="warning" title="Some sources could not be read">
            {unavailable.map((source) => SOURCE_LABEL[source]).join(", ")} could not be read, so this list may be incomplete.
          </Banner>
        ) : null}
        {data && !loadError && data.connections.length === 0 && unavailable.length === 0 ? (
          <p className="text-sm text-muted-foreground">No connections in this workspace yet.</p>
        ) : null}
        {data && !loadError && data.connections.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th scope="col" className="py-2 pr-3 font-medium">Provider</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Status</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Ownership</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Grant</th>
                  <th scope="col" className="py-2 pr-3 font-medium">How status is known</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Readiness</th>
                  <th scope="col" className="py-2 font-medium">Last verified</th>
                </tr>
              </thead>
              <tbody>
                {data.connections.map((connection) => {
                  const state = resolveConsoleConnection(connection, now);
                  return (
                  <tr key={connection.id} className="border-b border-border last:border-0 align-top">
                    <td className="py-2 pr-3 font-medium">{connection.providerKey}</td>
                    <td className="py-2 pr-3">
                      <StatusPill tone={LIFECYCLE[state.lifecycle].tone}>{LIFECYCLE[state.lifecycle].label}</StatusPill>
                      <span className="block text-xs text-muted-foreground">{reasonText(state.reasonCode)}</span>
                      <span className="block text-xs text-muted-foreground">Registry record: {RECORD[connection.status]}</span>
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      {OWNERSHIP[connection.ownershipMode]}
                      <span className="block text-muted-foreground">{BROKER[connection.broker]}</span>
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      {connection.subject === "organization" ? "Organization" : connection.yours ? "Yours" : "A member's"}
                    </td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground">{VERIFICATION[connection.verification]}</td>
                    <td className="py-2 pr-3"><Readiness readiness={state.readiness} /></td>
                    <td className="py-2 font-mono text-[11px] text-muted-foreground">{when(connection.lastVerifiedAt)}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
