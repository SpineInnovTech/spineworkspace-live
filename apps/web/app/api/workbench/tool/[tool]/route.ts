/**
 * Session-BFF tool proxy — forwards an allowlisted set of governed MCP-pool
 * tool calls with the session bearer, so browser surfaces never hold pool
 * credentials or call `mcp.spineworkspace.com/tool/*` directly (the client's
 * browser guard). Governance stays inside the pool tool itself.
 */

import { createHmac } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { fetchAuthoritativeInboxItems } from "@/lib/capability/authority-store";
import { parseInboxAction } from "@/lib/inbox-action";

export const dynamic = "force-dynamic";

function getMcpPoolUrl(): string {
  return (
    process.env.MCP_POOL_URL ||
    process.env.NEXT_PUBLIC_MCP_POOL_URL ||
    "https://mcp.test.spineworkspace.com"
  );
}

function mintMcpBridgeToken(actor: { tenantId: string; actorId: string; roles: string[] }, secret: string): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT", kid: "iw-edge-key-1" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      iss: "https://auth.spineworkspace.com",
      aud: "https://mcp.spineworkspace.com",
      sub: actor.actorId,
      tenant_id: actor.tenantId,
      role: actor.roles[0] || "member",
      scope:
        "continuity:read continuity:think continuity:write continuity:approve mcp:resources tenant:read memory:read context:share",
      iat: now,
      exp: now + 300,
    })
  ).toString("base64url");
  const data = `${header}.${payload}`;
  const sig = createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

const ALLOWED_TOOLS = new Set([
  "memory.read",
  "memory.propose",
  "inbox.list",
]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tool: string }> }
) {
  const { tool } = await params;
  if (!ALLOWED_TOOLS.has(tool)) {
    return NextResponse.json({ error: "tool_not_allowed" }, { status: 403 });
  }

  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  // A bearer being present is not authorization. Resolve tenant and workspace
  // before any MCP call or privileged local Inbox read, with or without a bridge secret.
  let actor: Awaited<ReturnType<typeof resolveCapabilityActor>>;
  try {
    actor = await resolveCapabilityActor(request);
  } catch {
    return NextResponse.json({ error: "identity_unavailable" }, { status: 503 });
  }
  if (!actor) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }
  const requestedTenant = request.headers.get("x-tenant-id");
  const requestedWorkspace = request.headers.get("x-workspace-id");
  if ((requestedTenant && requestedTenant !== actor.tenantId) ||
      (requestedWorkspace && requestedWorkspace !== actor.workspaceId)) {
    return NextResponse.json({ error: "scope_access_denied" }, { status: 403 });
  }
  const tenantId = actor.tenantId;
  const workspaceId = actor.workspaceId;

  let payload: Record<string, unknown> = {};
  try {
    const raw = await request.json();
    if (raw && typeof raw === "object") {
      payload = raw as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const inboxStatus = payload.status === "unread" || payload.status === "read" ? payload.status : "all";
  const inboxResponse = async (signalItems: Record<string, unknown>[], signalsAvailable: boolean) => {
    const unavailableSources: Array<"email" | "signals"> = signalsAvailable ? [] : ["signals"];
    let emailItems: Record<string, unknown>[] = [];
    try { emailItems = await fetchAuthoritativeInboxItems(tenantId, inboxStatus); }
    catch { unavailableSources.push("email"); }
    if (unavailableSources.length === 2) {
      return NextResponse.json({ error: "inbox_unavailable", unavailableSources }, { status: 503 });
    }
    const visibleSignals = signalItems.filter((item) => inboxStatus === "all" ||
      (inboxStatus === "unread" ? item.read === false : item.read === true));
    const items = [...emailItems, ...visibleSignals];
    return NextResponse.json({ items, total: items.length, ...(unavailableSources.length ? { unavailableSources } : {}) });
  };

  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();
  const mcpPoolUrl = getMcpPoolUrl();

  let outgoingBearer = bearer;
  const mcpSecret = process.env.OAUTH_HS256_SECRET;
  if (mcpSecret) {
    outgoingBearer = `Bearer ${mintMcpBridgeToken(actor, mcpSecret)}`;
  }

  const headers: Record<string, string> = {
    Authorization: outgoingBearer,
    "Content-Type": "application/json",
    "x-correlation-id": correlationId,
  };
  headers["x-tenant-id"] = tenantId;
  headers["x-workspace-id"] = workspaceId;

  // 1. Attempt MCP JSON-RPC 2.0 tools/call against the MCP server root
  const toolRpcMap: Record<string, { rpcName: string; rpcArgs: Record<string, unknown> }> = {
    "memory.read": {
      rpcName: "get_permitted_memory",
      rpcArgs: payload,
    },
    "memory.propose": {
      rpcName: "store_in_spine",
      rpcArgs: {
        content_type: payload.category || "memory_proposal",
        title: typeof payload.reasoning === "string" ? payload.reasoning : "Memory Proposal",
        body: JSON.stringify(payload.data ?? {}),
        target_layer: payload.scope === "user" ? "personal" : "team",
        evidence_refs: [],
      },
    },
    "inbox.list": {
      rpcName: "get_signals",
      rpcArgs: {
        status: "all",
        limit: typeof payload.limit === "number" ? payload.limit : 50,
      },
    },
  };

  const rpcConfig = toolRpcMap[tool];
  if (rpcConfig) {
    try {
      const rpcResponse = await fetch(mcpPoolUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: {
            name: rpcConfig.rpcName,
            arguments: rpcConfig.rpcArgs,
          },
        }),
        cache: "no-store",
      });

      if (rpcResponse.status === 401 || rpcResponse.status === 403) {
        const errorData = await rpcResponse.json().catch(() => ({ error: "unauthorized" }));
        return NextResponse.json(errorData, { status: rpcResponse.status });
      }

      if (rpcResponse.ok) {
        const rpcData = (await rpcResponse.json()) as {
          jsonrpc?: string;
          result?: { isError?: boolean; content?: Array<{ type?: string; text?: string }> };
          error?: { code?: number; message?: string };
        };

        // MCP tool denials can be carried in an HTTP 200 envelope. They must
        // not turn into a privileged Inbox read or a second transport attempt.
        if (rpcData.result?.isError || (rpcData.error && rpcData.error.code !== -32601)) {
          return NextResponse.json({ error: "tool_call_failed" }, { status: 502 });
        }

        if (rpcData.result?.content?.[0]?.text) {
          let parsed: any;
          try {
            parsed = JSON.parse(rpcData.result.content[0].text);
          } catch {
            parsed = rpcData.result.content[0].text;
          }

          if (tool === "inbox.list") {
            const rawSignals = Array.isArray(parsed?.signals)
              ? parsed.signals
              : Array.isArray(parsed)
              ? parsed
              : [];
            const signalItems = rawSignals.filter((s: any) => s && typeof s === "object" &&
              (typeof s.id === "string" && s.id.trim() || typeof s.signal_id === "string" && s.signal_id.trim()))
              .map((s: any) => ({
              governance_prepare: parseInboxAction(s.governance_prepare),
              id: String(s.id || s.signal_id),
              source: s.source_type === "email" ? "email" : "signal",
              sender: String(s.source || s.department || "System Signal"),
              subject: String(s.title || s.name || s.signal_type || "Business Signal"),
              preview: String(s.summary || s.description || s.message || ""),
              timestamp: String(s.created_at || s.timestamp || ""),
              ...(typeof s.read === "boolean" ? { read: s.read } : {}),
              urgency:
                s.severity === "critical" || s.severity === "urgent"
                  ? "urgent"
                  : s.severity === "high"
                  ? "high"
                  : "normal",
              linkedEntities: s.entity_id
                ? [
                    {
                      id: String(s.entity_id),
                      type: String(s.entity_type || "account"),
                      name: String(s.entity_name || s.entity_id),
                    },
                  ]
                : [],
            }));

            return inboxResponse(signalItems, true);
          }

          if (tool === "memory.read") {
            if (parsed && typeof parsed === "object") {
              if (Array.isArray(parsed.memory)) {
                return NextResponse.json(
                  {
                    memory: {
                      scope: String(payload.scope || "org"),
                      scopeId: String(payload.scopeId || "org_default"),
                      entries: parsed.memory,
                    },
                  },
                  { status: 200 }
                );
              }
              if (parsed.memory && typeof parsed.memory === "object") {
                return NextResponse.json({ memory: parsed.memory }, { status: 200 });
              }
              if (Array.isArray(parsed.items)) {
                return NextResponse.json(
                  {
                    memory: {
                      scope: String(payload.scope || "org"),
                      scopeId: String(payload.scopeId || "org_default"),
                      entries: parsed.items,
                    },
                  },
                  { status: 200 }
                );
              }
            }
          }

          if (tool === "memory.propose") {
            if (parsed?.proposal) {
              return NextResponse.json({ proposal: parsed.proposal }, { status: 200 });
            }
            return NextResponse.json(
              {
                proposal: {
                  id: String(parsed?.id || parsed?.trace_id || `prop_${Date.now()}`),
                  status: String(parsed?.status || "pending"),
                  governance: {
                    confidenceScore: 0.9,
                    requiresHITL: true,
                    approvalThreshold: 0.8,
                  },
                },
              },
              { status: 200 }
            );
          }

          return NextResponse.json(parsed, { status: 200 });
        }
      }
    } catch (rpcErr) {
      console.warn("[Workbench Tool BFF] JSON-RPC probe failed, falling back to REST:", rpcErr);
    }
  }

  // 2. Fallback to REST endpoint (${mcpPoolUrl}/tool/${tool}) for backwards compatibility and test harnesses
  try {
    const response = await fetch(`${mcpPoolUrl}/tool/${tool}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 403) {
      const errorData = await response.json().catch(() => ({ error: "unauthorized" }));
      return NextResponse.json(errorData, { status: response.status });
    }
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    if (tool === "inbox.list") {
      return inboxResponse([], false);
    }
    console.error("[Workbench Tool BFF] Error:", error);
    return NextResponse.json({ error: "tool_call_unavailable" }, { status: 502 });
  }
}
