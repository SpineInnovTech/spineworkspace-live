"use client";

import useSWR from "swr";
import { Banner, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleRecordTitleClass } from "./console-fields";
import { parseAgentRegistry, type AgentRegistryEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

async function read([path, scope]: [string, string]): Promise<AgentRegistryEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "agent_registry_unavailable"
    );
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    (body as { scope?: unknown }).scope !== scope ||
    !("data" in body)
  )
    throw new Error("agent_registry_scope_unavailable");
  const data = parseAgentRegistry((body as { data?: unknown }).data);
  if (!data) throw new Error("agent_registry_invalid");
  return data;
}

/**
 * Registered agent definitions from the intelligence runtime. Definitions only: this panel shows
 * what the runtime registers, not live instances, health or executions.
 */
export function AgentRegistryPanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/agent-registry", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
  const data = readState.error ? undefined : readState.data;

  return (
    <div className="space-y-4">
      <Banner variant="info" title="Definitions, not live instances">
        These are the agents the intelligence runtime registers. Runtime health lives in Agent Runtime;
        runs and outcomes live in Agent Executions.
      </Banner>
      {readState.error ? (
        <Banner variant="warning" title="Agent registry unavailable">
          The runtime registry could not be verified. No agent definition is shown.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading registered agents…</p>
      ) : null}
      {data ? (
        <Panel
          title="Registered agents"
          description={`Published by the intelligence runtime; checked ${new Date(data.observedAt).toLocaleString("en-US")}.`}
        >
          <ul className="space-y-2">
            {data.agents.map((agent) => (
              <li key={agent.id} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <strong className={consoleRecordTitleClass}>{agent.name}</strong>
                  <StatusPill tone="neutral">{agent.type}</StatusPill>
                </div>
                <p className="mt-1">{agent.description}</p>
                <p className={`mt-1 break-all ${consoleFactMonoClass}`}>{agent.id}</p>
                {agent.inputs.length ? (
                  <p className="mt-1 text-muted-foreground">Inputs: {agent.inputs.join(", ")}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
