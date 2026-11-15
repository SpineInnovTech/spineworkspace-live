"use client";
import { useRef, useState } from "react";
import useSWR from "swr";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleRecordClass, consoleRecordTitleClass } from "./console-fields";
import { parseMcpInventorySnapshot, type McpInventorySnapshot } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
const message: Record<string, string> = {
  mcp_discovery_runtime_unavailable:
    "Discovery is not configured in this environment. An operator must enable its private runtime and approve this server's origin.",
  mcp_inventory_changed: "The inventory changed. Refresh and review the current snapshot.",
  workspace_scope_changed: "Your workspace changed. Reload before continuing.",
  authentication_required: "Sign in again to continue.",
  mcp_admin_required: "A workspace administrator must make this change.",
};
function request(scope: string): Promise<{ scope: string; data: McpInventorySnapshot }>;
function request(
  scope: string,
  path: string,
  body: Record<string, unknown>
): Promise<{ scope: string; readbackRequired: true }>;
async function request(scope: string, path = "", body?: Record<string, unknown>) {
  const response = await fetch(`/api/v1/mcp-inventory${path}`, {
    method: body ? "POST" : "GET",
    headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const value: unknown = await response.json();
  if (
    !value ||
    typeof value !== "object" ||
    !("scope" in value) ||
    !response.ok ||
    value.scope !== scope
  ) {
    const code =
      value && typeof value === "object" && "error" in value && typeof value.error === "string"
        ? value.error
        : "";
    throw new Error(
      message[code] ?? "The MCP inventory could not be confirmed. Refresh before retrying."
    );
  }
  if (body) {
    if (!("readbackRequired" in value) || value.readbackRequired !== true)
      throw new Error("The change was not acknowledged.");
    return { scope, readbackRequired: true as const };
  }
  const data = "data" in value ? parseMcpInventorySnapshot(value.data) : null;
  if (!data) throw new Error("The MCP inventory response is incomplete.");
  return { scope, data };
}
export function McpInventoryPanel({
  scope,
  canManage,
  servers,
}: {
  scope: string;
  canManage: boolean;
  servers?: { id: string; name: string }[];
}) {
  const read = useSWR(["mcp-inventory", scope], () => request(scope), {
    shouldRetryOnError: false,
  });
  const [reviewed, setReviewed] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false),
    [error, setError] = useState<string>(),
    [result, setResult] = useState<{ serverId: string; revision: number; state: string }>();
  const busy = useRef(false);
  const data = read.error ? undefined : read.data?.data;
  const confirmed =
    result &&
    data?.items.find(
      (item) =>
        item.serverId === result.serverId &&
        item.revision === result.revision &&
        item.state === result.state
    );
  async function act(serverId: string, action: string, revision: number, snapshotHash?: string) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError(undefined);
    setResult(undefined);
    try {
      await request(scope, `/${encodeURIComponent(serverId)}/${action}`, {
        revision,
        ...(snapshotHash ? { snapshotHash } : {}),
      });
      const current = await request(scope);
      await read.mutate(current, { revalidate: false });
      const item = current.data.items.find((row) => row.serverId === serverId);
      const expected =
        action === "activate"
          ? "active"
          : action === "pause"
            ? "paused"
            : action === "revoke"
              ? "revoked"
              : null;
      if (
        !item ||
        item.revision !== revision + 1 ||
        (expected && item.state !== expected) ||
        (action === "activate" && item.reviewedHash !== snapshotHash)
      )
        throw new Error(
          "The independent read did not confirm this change. Refresh before retrying."
        );
      setResult({ serverId: item.serverId, revision: item.revision, state: item.state });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The operation is unconfirmed.");
      await read.mutate();
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <Panel
      title="Discover and review server tools"
      description="Review the exact tool inventory before enabling it for this workspace."
    >
      <div className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">
          Inventory activation records your review. Dynamic HTTPS servers still require a governed
          invocation adapter before their tools can run; prewired service capabilities retain their
          existing runtime.
        </p>
        <Button variant="outline" disabled={pending} onClick={() => void read.mutate()}>
          Refresh tool inventory
        </Button>
        {read.error ? (
          <Banner variant="warning" title="Inventory unavailable">
            {read.error instanceof Error ? read.error.message : "Try again later."}
          </Banner>
        ) : read.isLoading ? (
          <p role="status" className="text-sm leading-6 text-muted-foreground">Reading tool inventory…</p>
        ) : null}
        {error ? (
          <Banner variant="warning" title="MCP action needs attention">
            {error}
          </Banner>
        ) : null}
        {confirmed ? (
          <p role="status" className="text-sm leading-6">
            Readback confirms {confirmed.name}: {confirmed.state.replaceAll("_", " ")}.
          </p>
        ) : null}
        {data && !data.discoveryConfigured ? (
          <Banner variant="info" title="Discovery runtime not configured">
            The server registry is available. Discovery needs an operator-approved origin and
            private discovery runtime in this environment.
          </Banner>
        ) : null}
        {data?.items.map((item) => (
          <article key={item.serverId} className={`${consoleRecordClass} space-y-2`}>
            <div className="flex gap-2">
              <h3 className={consoleRecordTitleClass}>{item.name}</h3>
              <StatusPill tone={item.state === "active" ? "success" : "neutral"}>
                {item.state === "active" ? "Inventory active" : item.state}
              </StatusPill>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              Revision {item.revision} · {item.tools.length} discovered tools · {item.updatedAt}
            </p>
            {item.lastError ? (
              <p className="text-sm leading-6">
                Discovery: {item.lastError.replaceAll("_", " ")}. Authentication-required servers
                need a supported connection owner; this form does not accept credentials.
              </p>
            ) : null}
            {item.snapshotHash ? (
              <details>
                <summary className="cursor-pointer text-sm leading-6">Review tools and snapshot</summary>
                <p className="break-all font-mono text-sm leading-6">{item.snapshotHash}</p>
                <ul>
                  {item.tools.map((tool) => (
                    <li key={tool.name} className="my-2">
                      <strong className={consoleRecordTitleClass}>{tool.name}</strong>
                      <p className="text-sm leading-6">{tool.description}</p>
                      <pre className="overflow-x-auto whitespace-pre-wrap text-xs">
                        {JSON.stringify(tool.inputSchema, null, 2)}
                      </pre>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            {canManage && ["discovered", "paused"].includes(item.state) && item.snapshotHash ? (
              <label className="flex gap-2 text-sm leading-6">
                <input
                  type="checkbox"
                  checked={reviewed[item.serverId] === `${item.revision}:${item.snapshotHash}`}
                  onChange={(event) =>
                    setReviewed((previous) => ({
                      ...previous,
                      [item.serverId]: event.target.checked
                        ? `${item.revision}:${item.snapshotHash}`
                        : "",
                    }))
                  }
                />
                I reviewed this exact tool snapshot. This does not authorize tool execution.
              </label>
            ) : null}
            {canManage && item.state !== "revoked" ? (
              <div className="flex flex-wrap gap-2">
                {["discovered", "paused"].includes(item.state) && item.snapshotHash ? (
                  <Button
                    disabled={
                      pending || reviewed[item.serverId] !== `${item.revision}:${item.snapshotHash}`
                    }
                    onClick={() =>
                      void act(item.serverId, "activate", item.revision, item.snapshotHash!)
                    }
                  >
                    Activate reviewed inventory
                  </Button>
                ) : null}
                {["discovered", "active", "paused", "failed", "stale"].includes(item.state) ? (
                  <Button
                    variant="outline"
                    disabled={pending || !data.discoveryConfigured}
                    onClick={() => void act(item.serverId, "discover", item.revision)}
                  >
                    Rediscover tools
                  </Button>
                ) : null}
                {item.state !== "paused" ? (
                  <Button
                    variant="outline"
                    disabled={pending}
                    onClick={() => void act(item.serverId, "pause", item.revision)}
                  >
                    Pause inventory
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => void act(item.serverId, "revoke", item.revision)}
                >
                  Revoke inventory
                </Button>
              </div>
            ) : null}
          </article>
        ))}
        {data?.items.length === 0 ? <p>No workspace tool discovery has been requested.</p> : null}
        {canManage &&
          data &&
          servers
            ?.filter((server) => !data.items.some((item) => item.serverId === server.id))
            .map((server) => (
              <div key={server.id} className="flex items-center justify-between gap-2">
                <span>{server.name}</span>
                <Button
                  disabled={pending || !data.discoveryConfigured}
                  onClick={() => void act(server.id, "discover", 0)}
                >
                  Discover tools
                </Button>
              </div>
            ))}
      </div>
    </Panel>
  );
}
