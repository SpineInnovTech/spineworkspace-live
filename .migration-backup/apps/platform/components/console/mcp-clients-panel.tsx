"use client";

import useSWR from "swr";
import { Banner, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleRecordTitleClass } from "./console-fields";
import { parseMcpInventorySnapshot, type McpInventorySnapshot } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

async function read([path, scope]: [string, string]): Promise<McpInventorySnapshot> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "mcp_inventory_unavailable"
    );
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    (body as { scope?: unknown }).scope !== scope ||
    !("data" in body)
  )
    throw new Error("mcp_inventory_scope_unavailable");
  const data = parseMcpInventorySnapshot((body as { data?: unknown }).data);
  if (!data) throw new Error("mcp_inventory_invalid");
  return data;
}

function stateTone(state: string): "success" | "warning" | "danger" | "neutral" {
  if (state === "active" || state === "ready" || state === "applied" || state === "verified") return "success";
  if (state === "discovering" || state === "queued" || state === "pending" || state === "planned") return "warning";
  if (state === "failed" || state === "revoked" || state === "stale") return "danger";
  return "neutral";
}

/**
 * MCP clients and their connector bindings.
 *
 * The tenant registry snapshot supplies the client connections (registered MCP server endpoints) and
 * the provisioning bindings recorded for them. Host-side consent lives with the host; listing a
 * binding here grants nothing and does not verify tool access.
 */
export function McpClientsPanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/mcp-inventory", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
  const data = readState.error ? undefined : readState.data;
  const bindings = data?.provisioningBindings ?? [];

  return (
    <div className="space-y-4">
      <Banner variant="info" title="Consent happens in the host">
        These are the tenant&apos;s registered MCP client connections and the connector bindings recorded for
        them. A host signs in and consents in its own environment; a listed binding grants no tool access.
      </Banner>
      {readState.error ? (
        <Banner variant="warning" title="MCP inventory unavailable">
          The tenant registry could not be verified. No client, binding or tool state is shown.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading the MCP inventory…</p>
      ) : null}
      {data ? (
        <>
          <Panel
            title="Client connections"
            description="Registered MCP server endpoints for this workspace, by registry state."
          >
            {data.items.length ? (
              <ul className="space-y-2">
                {data.items.map((item) => (
                  <li
                    key={item.serverId}
                    className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <strong className={consoleRecordTitleClass}>{item.name}</strong>
                      <StatusPill tone={stateTone(item.state)}>{item.state}</StatusPill>
                    </div>
                    <p className={`mt-1 break-all ${consoleFactMonoClass}`}>{item.url}</p>
                    <p className="mt-1 text-muted-foreground">
                      {item.tools.length} tools · {item.resources.length} resources · {item.prompts.length} prompts ·
                      revision {item.revision} · updated {new Date(item.updatedAt).toLocaleString("en-US")}
                    </p>
                    {item.lastError ? (
                      <p className="mt-1 text-muted-foreground">Last error: {item.lastError}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                No MCP client connections are registered for this workspace. The host keeps its own connections
                until one is registered here.
              </p>
            )}
          </Panel>
          <Panel
            title="Connector bindings"
            description="Provisioning bindings recorded for this workspace, with their workflow state and lifecycle facts."
          >
            {bindings.length ? (
              <ul className="space-y-2">
                {bindings.map((binding) => (
                  <li key={binding.bindingId} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <strong className={consoleRecordTitleClass}>{binding.resourceId}</strong>
                      <StatusPill tone={stateTone(binding.workflowState)}>{binding.workflowState.replace(/_/g, " ")}</StatusPill>
                    </div>
                    <p className={`mt-1 break-all ${consoleFactMonoClass}`}>{binding.bindingId}</p>
                    <p className="mt-1 text-muted-foreground">
                      {binding.resourceKind} · {binding.provisioner} · authority {binding.authority.scope} on{" "}
                      {binding.authority.targetId} · updated {new Date(binding.updatedAt).toLocaleString("en-US")}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {binding.facts.map((fact) => (
                        <li key={fact.dimension}>
                          <StatusPill tone={stateTone(fact.state)}>
                            {fact.dimension.replace(/_/g, " ")}: {fact.state.replace(/_/g, " ")}
                          </StatusPill>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                No connector bindings are recorded for this workspace yet.
              </p>
            )}
          </Panel>
        </>
      ) : null}
    </div>
  );
}
