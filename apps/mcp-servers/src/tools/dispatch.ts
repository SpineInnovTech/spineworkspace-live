/**
 * spinetools-mcp — tool dispatch.
 *
 * Single dispatch table shared by the MCP surface (/mcp tools/call) and the
 * REST compatibility surface (/api/*) consumed by the existing agent-facing
 * iw-mcppool bridge.
 *
 * Every handler resolves against REAL backing services via service bindings,
 * scoped by the caller's tenant. spine_context is the primary tool — it
 * assembles the canonical ActiveContextBundle via context-fetch.
 */

import type { SpineRequestContext } from "../gateway/request-context";
import { assembleSpineContext, type ServiceBinding } from "../fabric/context";

export interface ToolBindings {
  SPINE?: ServiceBinding;
  KNOWLEDGE?: ServiceBinding;
  CONTINUITY?: ServiceBinding;
  TWIN?: ServiceBinding;
  SIGNALS?: ServiceBinding;
  WORKFLOW?: ServiceBinding;
  GOVERN?: ServiceBinding;
  INTELLIGENCE?: ServiceBinding;
  CONNECTOR?: ServiceBinding;
  HERMES?: ServiceBinding;
  AGENT_REGISTRY?: ServiceBinding;
  CONTEXT_FETCH?: ServiceBinding;
  GATEWAY_CONNECTOR_AUTH_SECRET?: string;
  /** Trusted-service secret for Govern (`x-service-secret`). Without it no intent can be prepared. */
  GOVERN_SERVICE_SECRET?: string;
  CONTEXT_FETCH_ASSERTION_SECRET?: string;
  AI?: Ai;
  VECTORIZE_INDEX?: VectorizeIndex;
  AI_SEARCH?: AutoRAG;
  AI_GATEWAY_ID?: string;
}

type Args = Record<string, unknown>;
type ToolResult = Record<string, unknown>;

// ─── Internal fetch helper ───────────────────────────────────────────────────

function internalHeaders(
  principal: SpineRequestContext,
  env: ToolBindings
): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    "x-tenant-id": principal.tenantId,
    "x-user-id": principal.userId,
    "x-request-id": principal.requestId,
  };
  if (env.GATEWAY_CONNECTOR_AUTH_SECRET) {
    h["cf-worker"] = "spine-mcp-gateway";
    h["x-iw-gateway-auth"] = env.GATEWAY_CONNECTOR_AUTH_SECRET;
  }
  return h;
}

async function svc(
  binding: ServiceBinding | undefined,
  name: string,
  method: string,
  path: string,
  principal: SpineRequestContext,
  env: ToolBindings,
  body?: unknown
): Promise<ToolResult> {
  if (!binding) return { error: `${name} binding unavailable` };
  const res = await binding.fetch(
    new Request(`https://${name.toLowerCase()}.internal${path}`, {
      method,
      headers: internalHeaders(principal, env),
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  );
  const text = await res.text();
  let data: unknown;
  let contract = true;
  if (text.trim() === "") {
    data = {};
  } else {
    try {
      data = JSON.parse(text);
    } catch {
      contract = false;
      data = { raw: text.slice(0, 4000) };
    }
  }
  if (!res.ok) {
    return { error: `${name} ${res.status} :: ${JSON.stringify(data).slice(0, 500)}` };
  }
  if (!contract) {
    // A 2xx that is not a JSON contract response is not success. Some backing
    // services answer unmatched routes with a plain-text 200 ("OK: <url>"),
    // which previously surfaced to hosts as a successful tool result.
    return {
      error: `${name} ${res.status} :: non_contract_response ${JSON.stringify(data).slice(0, 200)}`,
    };
  }
  return data as ToolResult;
}

/** Deterministic UUID from a tenant slug — knowledge ingest requires uuid ids. */
async function uuidFromString(input: string): Promise<string> {
  const digest = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input))
  );
  digest[6] = (digest[6] & 0x0f) | 0x50; // version 5-style
  digest[8] = (digest[8] & 0x3f) | 0x80; // variant
  const hex = [...digest.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown) => (typeof v === "string" && v.length ? v : undefined);

// ─── Governance: intent → immutable plan (Govern /v1/capability/*) ─────────
//
// A host expresses WHAT should happen (a governed semantic capability plus the
// expected effect). Govern resolves the capability, binds the route and
// credential owner, persists an immutable execution plan and returns its
// decision. Nothing here executes, approves or names a provider.

const EVIDENCE_KINDS = [
  "source_record",
  "spine_entity",
  "projection",
  "twin_reasoning",
  "document",
  "signal",
  "prior_execution",
] as const;

async function govern(
  env: ToolBindings,
  principal: SpineRequestContext,
  method: "GET" | "POST",
  path: string,
  body?: unknown
): Promise<ToolResult> {
  if (!env.GOVERN) return { error: "GOVERN binding unavailable" };
  if (!env.GOVERN_SERVICE_SECRET) {
    return { error: "GOVERN service secret unavailable: no intent can be prepared or read" };
  }
  const res = await env.GOVERN.fetch(
    new Request(`https://govern.internal${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-service-secret": env.GOVERN_SERVICE_SECRET,
        "x-tenant-id": principal.tenantId,
        // Tenants without a provisioned workspace record (Customer Zero today)
        // use the tenant as the workspace boundary. Never caller-asserted.
        "x-workspace-id": principal.tenantId,
        "x-actor-id": principal.userId,
        "x-actor-type": "agent",
        "x-actor-roles": principal.roles.join(","),
        "x-actor-permissions": principal.permissions.join(","),
        "x-request-id": principal.requestId,
        "x-correlation-id": principal.requestId,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  );
  const text = await res.text();
  let data: unknown;
  try {
    data = text.trim() === "" ? {} : JSON.parse(text);
  } catch {
    return { error: `GOVERN ${res.status} :: non_contract_response` };
  }
  if (!res.ok) {
    return { error: `GOVERN ${res.status} :: ${JSON.stringify(data).slice(0, 500)}` };
  }
  return data as ToolResult;
}

function evidenceRefs(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  const now = new Date().toISOString();
  return value.slice(0, 50).flatMap((item) => {
    if (typeof item === "string" && item.length) {
      return [{ id: item.slice(0, 240), kind: "source_record", capturedAt: now }];
    }
    if (item && typeof item === "object") {
      const e = item as Record<string, unknown>;
      const id = str(e.id);
      if (!id) return [];
      const kind = (EVIDENCE_KINDS as readonly string[]).includes(String(e.kind))
        ? String(e.kind)
        : "source_record";
      return [
        {
          id: id.slice(0, 240),
          kind,
          ...(str(e.uri) ? { uri: String(e.uri).slice(0, 2000) } : {}),
          capturedAt: str(e.captured_at) ?? now,
          ...(str(e.summary) ? { summary: String(e.summary).slice(0, 2000) } : {}),
        },
      ];
    }
    return [];
  });
}

// ─── Tool dispatch ───────────────────────────────────────────────────────────

export async function dispatchTool(
  name: string,
  args: Args,
  principal: SpineRequestContext,
  env: ToolBindings
): Promise<ToolResult> {
  switch (name) {
    // ── Context (primary — canonical ActiveContextBundle) ──
    case "spine_context": {
      return assembleSpineContext(principal, args as any, env);
    }

    // ── Knowledge Bank ──
    case "iw_kb_search": {
      const r = await svc(env.KNOWLEDGE, "KNOWLEDGE", "POST", "/knowledge/search", principal, env, {
        query: args.query,
        top_k: num(args.limit, 10),
        type: "semantic",
        source_types: args.topics,
        include_metadata: true,
      });
      const results = (r as any)?.data?.results ?? (r as any)?.results;
      if (r.error) return r;
      return {
        results: (results ?? []).map((x: any) => ({
          id: x.chunk_id ?? x.id,
          title: x.metadata?.title ?? x.title ?? x.document_id,
          topics: x.metadata?.topics ?? [],
          excerpt: x.content?.slice(0, 500) ?? x.excerpt,
          score: x.score,
        })),
      };
    }
    case "iw_kb_list_recent": {
      const r = await svc(
        env.SPINE,
        "SPINE",
        "GET",
        `/api/v1/spine/knowledge?limit=${num(args.limit, 10)}`,
        principal,
        env
      );
      if (r.error) return r;
      const rows = (r as any).data ?? [];
      return {
        items: rows.map((d: any) => ({
          id: d.id ?? d.canonical_id,
          title: d.name ?? d.title,
          topics: d.metadata?.topics ?? [],
          updated_at: d.updated_at ?? d.created_at,
        })),
      };
    }
    case "iw_kb_get": {
      const r = await svc(
        env.KNOWLEDGE,
        "KNOWLEDGE",
        "GET",
        "/v1/knowledge/documents",
        principal,
        env
      );
      if (r.error) return r;
      const doc = ((r as any).data ?? []).find((d: any) => d.id === args.article_id);
      if (!doc) return { error: `article not found: ${args.article_id}` };
      return {
        title: doc.title,
        content_md:
          doc.metadata?.content_md ??
          doc.metadata?.content ??
          "(metadata only — full body not exposed by document list)",
        topics: doc.metadata?.topics ?? [],
        tags: doc.metadata?.tags ?? [],
        updated_at: doc.created_at,
      };
    }
    case "iw_kb_write": {
      return svc(env.KNOWLEDGE, "KNOWLEDGE", "POST", "/v1/knowledge/ingest", principal, env, {
        tenant_id: await uuidFromString(principal.tenantId),
        file_id: crypto.randomUUID(),
        doc_type: "technical_manual",
        name: args.title,
        content: args.content_md,
      });
    }

    // ── Memory ──
    case "iw_memory_read": {
      if (str(args.session_id)) {
        const r = await svc(
          env.CONTINUITY,
          "CONTINUITY",
          "GET",
          `/v1/continuity/sessions/${encodeURIComponent(String(args.session_id))}`,
          principal,
          env
        );
        if (r.error) return r;
        const events = (r as any).data?.events ?? (r as any).events ?? [];
        return {
          items: events.map((e: any) => ({
            id: e.id,
            role: e.metadata?.role ?? "assistant",
            content: typeof e.content === "string" ? e.content : JSON.stringify(e.content),
            session_id: e.session_id,
            created_at: e.created_at,
            metadata: e.metadata,
          })),
        };
      }
      const r = await svc(
        env.CONTINUITY,
        "CONTINUITY",
        "GET",
        `/v1/continuity/sessions?limit=${num(args.limit, 20)}`,
        principal,
        env
      );
      if (r.error) return r;
      const sessions = (r as any).data?.sessions ?? (r as any).sessions ?? (r as any).data ?? [];
      return {
        items: (Array.isArray(sessions) ? sessions : []).map((s: any) => ({
          id: s.id,
          role: "system",
          content: `Session ${s.id} — ${s.event_count ?? 0} events, status ${s.status ?? "?"}`,
          session_id: s.id,
          created_at: s.started_at ?? s.created_at,
          metadata: s.metadata,
        })),
      };
    }
    case "iw_memory_write": {
      const r = await svc(
        env.CONTINUITY,
        "CONTINUITY",
        "POST",
        "/v1/continuity/events",
        principal,
        env,
        {
          session_id: args.session_id,
          type: "cognition.event",
          user_id: str(args.user_id) ?? principal.userId,
          account_id: principal.accountId,
          content: { role: args.role ?? "assistant", text: args.content },
          source: "spinetools-mcp",
          metadata: { role: args.role ?? "assistant", ...(args.metadata as object) },
        }
      );
      if (r.error) return r;
      const ev = (r as any).data?.event ?? (r as any).data ?? r;
      return { id: ev.id ?? ev.event_id, created_at: ev.created_at };
    }
    case "iw_org_memory_search": {
      const r = await svc(
        env.KNOWLEDGE,
        "KNOWLEDGE",
        "GET",
        `/v1/memories?limit=${num(args.limit, 10)}`,
        principal,
        env
      );
      if (r.error) return r;
      const q = String(args.query ?? "").toLowerCase();
      let items = ((r as any).memories ?? []).map((m: any) => ({
        id: m.id,
        content: m.content,
        category: m.memory_type,
        confidence: m.confidence,
        created_at: m.created_at,
      }));
      if (q) items = items.filter((m: any) => m.content?.toLowerCase().includes(q));
      if (str(args.category)) items = items.filter((m: any) => m.category === args.category);
      return { items };
    }
    case "iw_proposal_list": {
      // Canonical proposals surface: INTELLIGENCE /v1/proposals (governApp)
      // — the governed_proposals D1 store, NOT the Slack triage bot.
      const statusArg = str(args.status);
      const statusParam =
        !statusArg || statusArg === "all"
          ? ""
          : `&status=${encodeURIComponent(statusArg === "pending" ? "pending_review" : statusArg)}`;
      const r = await svc(
        env.INTELLIGENCE,
        "INTELLIGENCE",
        "GET",
        `/v1/proposals?limit=${num(args.limit, 20)}${statusParam}`,
        principal,
        env
      );
      if (r.error) return r;
      const rows = Array.isArray((r as any).data) ? (r as any).data : [];
      return {
        proposals: rows.map((t: any) => ({
          id: t.id,
          content_type: t.originating_entity_type ?? t.action_type,
          title: t.action_description?.slice?.(0, 120) ?? t.id,
          confidence: t.confidence,
          governance_state: t.status ?? "pending_review",
          created_at: t.created_at,
        })),
      };
    }
    case "iw_signal_list": {
      const r = await svc(
        env.SIGNALS,
        "SIGNALS",
        "GET",
        `/signals/list?tenant_id=${encodeURIComponent(principal.tenantId)}&limit=${num(args.limit, 20)}`,
        principal,
        env
      );
      if (r.error) return r;
      const rows = Array.isArray(r) ? r : ((r as any).signals ?? (r as any).data ?? []);
      return {
        signals: (Array.isArray(rows) ? rows : []).map((s: any) => ({
          id: s.id,
          type: s.signal_type ?? s.type,
          title: s.title ?? s.name,
          severity: s.severity,
          confidence: s.confidence,
          body: s.body ?? s.description,
          status: s.status ?? "pending_review",
        })),
      };
    }

    // ── Spine entities ──
    case "iw_spine_entity_get": {
      // entity360 first (richest projection), then fall back to entity scan.
      const e360 = await svc(
        env.SPINE,
        "SPINE",
        "GET",
        `/api/v1/spine/operational/entity360/${encodeURIComponent(String(args.entity_id))}`,
        principal,
        env
      );
      if (!e360.error) return e360;
      const r = await svc(
        env.SPINE,
        "SPINE",
        "GET",
        `/api/v1/spine/entities?limit=100${str(args.entity_type) ? `&type=${encodeURIComponent(String(args.entity_type))}` : ""}`,
        principal,
        env
      );
      if (r.error) return r;
      const entity = ((r as any).data ?? []).find(
        (e: any) => e.canonical_id === args.entity_id || e.id === args.entity_id
      );
      if (!entity) return { error: `entity not found: ${args.entity_id}` };
      return {
        id: entity.canonical_id,
        entity_type: entity.entity_type,
        metadata: entity.metadata,
        payload: entity.data,
        created_at: entity.valid_from,
        updated_at: entity.valid_from,
      };
    }
    case "iw_spine_entity_list": {
      const limit = num(args.limit, 20);
      const offset = num(args.offset, 0);
      const r = await svc(
        env.SPINE,
        "SPINE",
        "GET",
        `/api/v1/spine/entities?type=${encodeURIComponent(String(args.entity_type))}&limit=${limit + offset}`,
        principal,
        env
      );
      if (r.error) return r;
      const all = (r as any).data ?? [];
      return {
        entities: all.slice(offset, offset + limit).map((e: any) => ({
          id: e.canonical_id,
          entity_type: e.entity_type,
          metadata: e.metadata,
          payload: args.include_payload === false ? undefined : e.data,
          created_at: e.valid_from,
          updated_at: e.valid_from,
        })),
        count: all.length,
      };
    }
    case "iw_spine_entity_search": {
      const r = await svc(
        env.SPINE,
        "SPINE",
        "GET",
        `/api/v1/spine/entities?limit=100${str(args.entity_type) ? `&type=${encodeURIComponent(String(args.entity_type))}` : ""}`,
        principal,
        env
      );
      if (r.error) return r;
      const q = String(args.query ?? "").toLowerCase();
      const scored = ((r as any).data ?? [])
        .map((e: any) => {
          const hay = `${e.name ?? ""} ${JSON.stringify(e.data ?? {})}`.toLowerCase();
          let score = 0;
          for (const term of q.split(/\s+/)) if (term && hay.includes(term)) score++;
          return { e, score };
        })
        .filter((x: any) => x.score > 0)
        .sort((a: any, b: any) => b.score - a.score)
        .slice(0, num(args.limit, 10));
      return {
        entities: scored.map(({ e, score }: any) => ({
          id: e.canonical_id,
          entity_type: e.entity_type,
          metadata: e.metadata,
          payload: args.include_payload === false ? undefined : e.data,
          score,
          updated_at: e.valid_from,
        })),
      };
    }
    case "iw_semantic_search": {
      const r = await svc(env.KNOWLEDGE, "KNOWLEDGE", "POST", "/knowledge/search", principal, env, {
        query: args.query,
        top_k: num(args.limit, 10),
        type: "semantic",
        entity_type: str(args.entity_type),
        include_metadata: true,
      });
      if (r.error) return r;
      const results = (r as any)?.data?.results ?? (r as any)?.results ?? [];
      return {
        results: results.map((x: any) => ({
          source: x.source_type ?? "knowledge",
          id: x.chunk_id ?? x.id,
          title: x.metadata?.title ?? x.title,
          excerpt: x.content?.slice(0, 300),
          payload: x.metadata,
          score: x.score,
        })),
      };
    }

    // ── Twin ──
    case "iw_twin_chat": {
      const r = await svc(env.TWIN, "TWIN", "POST", "/v1/chat/completions", principal, env, {
        messages: [{ role: "user", content: args.message }],
        stream: false,
      });
      if (r.error) return r;
      return {
        reply: (r as any).choices?.[0]?.message?.content ?? "",
        session_id: str(args.session_id) ?? `sess_${crypto.randomUUID().slice(0, 8)}`,
        model: (r as any).model,
        proposals: [],
      };
    }
    case "iw_twin_brief": {
      const r = await svc(env.SPINE, "SPINE", "GET", "/api/v1/spine/workbench", principal, env);
      if (r.error) return r;
      const wb = r as any;
      const brief = [
        `# Morning Brief — ${new Date().toISOString().slice(0, 10)}`,
        "",
        `**Tenant:** ${principal.tenantId}`,
        "",
        "## Overview",
        "```json",
        JSON.stringify(wb.data?.overview ?? wb.overview ?? {}, null, 2).slice(0, 1500),
        "```",
        "",
        "## Signals",
        "```json",
        JSON.stringify(wb.data?.signals ?? wb.signals ?? [], null, 2).slice(0, 1500),
        "```",
        "",
        "## Recent Knowledge",
        "```json",
        JSON.stringify(wb.data?.knowledge ?? wb.knowledge ?? [], null, 2).slice(0, 1000),
        "```",
      ].join("\n");
      return { brief_md: brief, generated_at: new Date().toISOString() };
    }

    // ── Workflows / AI ──
    case "iw_workflow_trigger": {
      const workflow = str(args.workflow) ?? "twin-session";
      return svc(
        env.WORKFLOW,
        "WORKFLOW",
        "POST",
        `/trigger/${encodeURIComponent(workflow)}`,
        principal,
        env,
        {
          ...(args.params as object),
          tenant_id: principal.tenantId,
          user_id: principal.userId,
        }
      );
    }
    case "ai_chat": {
      const r = await svc(env.TWIN, "TWIN", "POST", "/v1/chat/completions", principal, env, {
        model: args.model,
        messages: [
          ...(args.system_prompt ? [{ role: "system", content: args.system_prompt }] : []),
          { role: "user", content: args.message },
        ],
        max_tokens: num(args.max_tokens, 1024),
        temperature: num(args.temperature, 0.7),
        stream: false,
      });
      if (r.error) return r;
      return {
        reply: (r as any).choices?.[0]?.message?.content ?? "",
        model: (r as any).model,
        usage: (r as any).usage,
      };
    }
    case "ai_list_models": {
      return svc(env.TWIN, "TWIN", "GET", "/v1/models", principal, env);
    }

    // ── Fabric plane (Cloudflare primitives) ──
    case "fabric_chat": {
      if (!env.AI) return { error: "Workers AI binding unavailable" };
      const model = str(args.model) ?? "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
      const messages: Array<{ role: string; content: string }> = [];
      if (args.system_prompt)
        messages.push({ role: "system", content: String(args.system_prompt) });
      messages.push({ role: "user", content: String(args.message) });
      const res = (await env.AI.run(model as any, {
        messages,
        max_tokens: num(args.max_tokens, 1024),
        temperature: num(args.temperature, 0.7),
      })) as { response?: string };
      return { model, reply: res.response ?? res };
    }
    case "fabric_embed": {
      if (!env.AI) return { error: "Workers AI binding unavailable" };
      const emb = (await env.AI.run("@cf/baai/bge-base-en-v1.5" as any, {
        text: [String(args.text)],
      })) as { data?: number[][] };
      const vector = emb.data?.[0] ?? [];
      const out: ToolResult = { dimensions: vector.length };
      if (str(args.vector_id) && env.VECTORIZE_INDEX) {
        await env.VECTORIZE_INDEX.upsert([
          {
            id: String(args.vector_id),
            values: vector,
            metadata: { tenant_id: principal.tenantId, ...((args.metadata as object) ?? {}) },
          },
        ]);
        out.upserted = args.vector_id;
      }
      return out;
    }
    case "fabric_vector_query": {
      if (!env.AI || !env.VECTORIZE_INDEX) {
        return { error: "AI/Vectorize bindings unavailable" };
      }
      const emb = (await env.AI.run("@cf/baai/bge-base-en-v1.5" as any, {
        text: [String(args.text)],
      })) as { data?: number[][] };
      const vector = emb.data?.[0] ?? [];
      const matches = await env.VECTORIZE_INDEX.query(vector, {
        topK: Math.min(num(args.top_k, 10), 50),
        returnMetadata: "all",
      });
      // Enforce tenant isolation on the shared index.
      const filtered = (matches.matches ?? []).filter(
        (m) => (m.metadata as any)?.tenant_id === principal.tenantId
      );
      return { matches: filtered };
    }
    case "fabric_health": {
      const probes: Record<string, unknown> = {
        workersAI: env.AI ? "bound" : "unbound",
        vectorize: env.VECTORIZE_INDEX ? "bound" : "unbound",
        aiSearch: env.AI_SEARCH ? "bound" : "unbound",
        aiGateway: env.AI_GATEWAY_ID ?? null,
      };
      const probe = async (key: string, f: ServiceBinding | undefined, path: string) => {
        if (!f) {
          probes[key] = "unbound";
          return;
        }
        try {
          const r = await f.fetch(
            new Request(`https://internal${path}`, {
              headers: internalHeaders(principal, env),
            })
          );
          probes[key] = r.ok ? `ok (${r.status})` : `error (${r.status})`;
        } catch (e) {
          probes[key] = `error: ${e instanceof Error ? e.message : String(e)}`;
        }
      };
      await Promise.all([
        probe("contextFetch", env.CONTEXT_FETCH, "/health"),
        probe("spine", env.SPINE, "/health"),
        probe("continuity", env.CONTINUITY, "/health"),
        probe("signals", env.SIGNALS, "/health"),
        probe("knowledge", env.KNOWLEDGE, "/health"),
        probe("twin", env.TWIN, "/health"),
        probe("connector", env.CONNECTOR, "/health"),
        probe("govern", env.GOVERN, "/health"),
        probe("hermes", env.HERMES, "/health"),
      ]);
      return probes;
    }

    // ── Connectors / governance / A2A ──
    case "spine_connector_call": {
      return svc(
        env.CONNECTOR,
        "CONNECTOR",
        "POST",
        "/internal/capability/dispatch",
        principal,
        env,
        {
          tenant_id: principal.tenantId,
          provider: args.provider,
          capability: args.capability,
          params: args.params ?? {},
        }
      );
    }
    case "agents_list": {
      return svc(env.AGENT_REGISTRY, "AGENT_REGISTRY", "GET", "/api/agents", principal, env);
    }

    case "get_available_actions": {
      return govern(env, principal, "GET", "/v1/capabilities");
    }
    case "prepare_action": {
      const capabilityId = str(args.capability_id);
      const intent = str(args.intent);
      if (!capabilityId || !intent) {
        return { error: "prepare_action requires capability_id and intent" };
      }
      return govern(env, principal, "POST", "/v1/capability/prepare", {
        capability_id: capabilityId,
        input: args.input && typeof args.input === "object" ? args.input : {},
        expected_effects: [
          {
            description: intent,
            ...(str(args.target_id) ? { targetId: args.target_id } : {}),
          },
        ],
        evidence: evidenceRefs(args.evidence),
        origin: "mcp",
        work_id: str(args.work_id) ?? principal.workId,
        entity_id: str(args.entity_id),
        entity_type: str(args.entity_type),
        idempotency_key: str(args.idempotency_key),
        correlation_id: principal.requestId,
      });
    }
    case "get_action_plan": {
      const planId = str(args.plan_id);
      if (!planId) return { error: "get_action_plan requires plan_id" };
      return govern(
        env,
        principal,
        "GET",
        `/v1/capability/plans/${encodeURIComponent(planId)}`
      );
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// ─── Tool catalog (context first — it is the primary tool) ───────────────────
// Shared by tools/list discovery and tools/call dispatch.

export const TOOL_CATALOG = [
  {
    name: "spine_context",
    description:
      "PRIMARY TOOL. Assemble the authorized Spine context bundle (identity, tenant, entity, " +
      "knowledge, memory, evidence, capabilities, policy) — an ActiveContextBundle from " +
      "context-fetch, or a clearly-marked degraded fan-out when unavailable. Ground every " +
      "other tool call or agent step in this bundle.",
    inputSchema: {
      type: "object",
      properties: {
        entity_id: { type: "string", description: "Spine entity/account ID to anchor context" },
        entity_type: { type: "string" },
        scopes: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "entity",
              "relationships",
              "knowledge",
              "memory",
              "evidence",
              "capabilities",
              "entity360",
            ],
          },
        },
        relationship_depth: { type: "number", description: "0–32, default 1" },
        projection_id: { type: "string", description: "Default spine.workbench" },
        view_id: { type: "string" },
      },
    },
    annotations: { category: "context", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_kb_search",
    description: "Semantic search over the Knowledge Bank. Returns titles, excerpts, article IDs.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number", default: 10 },
        topics: { type: "array", items: { type: "string" } },
        response_format: { type: "string", enum: ["markdown", "json"], default: "markdown" },
      },
      required: ["query"],
    },
    annotations: { category: "knowledge", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_kb_get",
    description: "Retrieve a KB article by ID.",
    inputSchema: {
      type: "object",
      properties: { article_id: { type: "string" } },
      required: ["article_id"],
    },
    annotations: { category: "knowledge", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_kb_list_recent",
    description: "List recently updated KB articles, optionally filtered by topic.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "number", default: 10 }, topic: { type: "string" } },
    },
    annotations: { category: "knowledge", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_kb_write",
    description:
      "Create or update a KB article (Markdown). WRITE — capture decisions and learnings.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        content_md: { type: "string" },
        topics: { type: "array", items: { type: "string" } },
        tags: { type: "array", items: { type: "string" } },
        visibility: { type: "string", enum: ["private", "team", "org"], default: "team" },
      },
      required: ["title", "content_md"],
    },
    annotations: { category: "knowledge", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "iw_memory_read",
    description: "Read conversational memory entries; filter by session_id or role.",
    inputSchema: {
      type: "object",
      properties: {
        session_id: { type: "string" },
        limit: { type: "number", default: 20 },
        role: { type: "string", enum: ["user", "assistant", "system", "all"], default: "all" },
      },
    },
    annotations: { category: "memory", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_memory_write",
    description: "Write a conversational memory entry (session capture, handoffs, system events).",
    inputSchema: {
      type: "object",
      properties: {
        session_id: { type: "string" },
        role: { type: "string", enum: ["user", "assistant", "system"] },
        content: { type: "string" },
        metadata: { type: "object" },
      },
      required: ["session_id", "role", "content"],
    },
    annotations: { category: "memory", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "iw_org_memory_search",
    description: "Search approved org memory (decisions, patterns, learnings, commitments).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number", default: 10 },
        category: { type: "string" },
      },
      required: ["query"],
    },
    annotations: { category: "memory", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_proposal_list",
    description:
      "List memory proposals in the governance queue (candidate → staging → approved/rejected).",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["pending", "approved", "rejected", "all"],
          default: "pending",
        },
        limit: { type: "number", default: 20 },
      },
    },
    annotations: { category: "governance", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_signal_list",
    description: "List intelligence signals (risks, opportunities, trends, anomalies).",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["pending_review", "reviewed", "all"],
          default: "pending_review",
        },
        limit: { type: "number", default: 20 },
      },
    },
    annotations: { category: "signals", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_spine_entity_get",
    description: "Retrieve a single Spine entity by ID with full payload (entity360 preferred).",
    inputSchema: {
      type: "object",
      properties: {
        entity_id: { type: "string" },
        entity_type: { type: "string" },
        include_payload: { type: "boolean", default: true },
      },
      required: ["entity_id"],
    },
    annotations: { category: "spine", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_spine_entity_list",
    description: "List Spine entities of a given type with full payload.",
    inputSchema: {
      type: "object",
      properties: {
        entity_type: { type: "string" },
        limit: { type: "number", default: 20 },
        offset: { type: "number", default: 0 },
        include_payload: { type: "boolean", default: true },
      },
      required: ["entity_type"],
    },
    annotations: { category: "spine", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_spine_entity_search",
    description: "Search Spine entities — returns full payload + metadata.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        entity_type: { type: "string" },
        limit: { type: "number", default: 10 },
        include_payload: { type: "boolean", default: true },
      },
      required: ["query"],
    },
    annotations: { category: "spine", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_semantic_search",
    description: "Cross-content semantic search across KB, Spine entities, org memory, signals.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        entity_types: { type: "array", items: { type: "string" } },
        limit: { type: "number", default: 10 },
        response_format: { type: "string", enum: ["markdown", "json"], default: "markdown" },
      },
      required: ["query"],
    },
    annotations: { category: "search", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_twin_chat",
    description: "Send a message to the IntegrateWise Twin (context-grounded reasoning).",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string" },
        session_id: { type: "string" },
        user_id: { type: "string" },
        use_knowledge: { type: "boolean", default: true },
      },
      required: ["message"],
    },
    annotations: { category: "twin", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "iw_twin_brief",
    description: "Generate a morning brief — signals, pending proposals, tasks, context.",
    inputSchema: {
      type: "object",
      properties: {
        user_id: { type: "string" },
        include_signals: { type: "boolean", default: true },
        include_proposals: { type: "boolean", default: true },
        include_tasks: { type: "boolean", default: true },
      },
    },
    annotations: { category: "twin", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "iw_workflow_trigger",
    description: "Trigger a durable workflow (twin-session, memory-consolidation).",
    inputSchema: {
      type: "object",
      properties: {
        workflow: { type: "string", enum: ["twin-session", "memory-consolidation"] },
        params: { type: "object" },
      },
      required: ["workflow"],
    },
    annotations: { category: "workflow", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "ai_chat",
    description: "Chat completion via the twin orchestrator / model fabric.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string" },
        model: { type: "string" },
        system_prompt: { type: "string" },
        max_tokens: { type: "number", default: 1024 },
        temperature: { type: "number", default: 0.7 },
      },
      required: ["message"],
    },
    annotations: { category: "fabric", readOnlyHint: false, riskLevel: "low" },
  },
  {
    name: "ai_list_models",
    description: "List available models on the twin orchestrator.",
    inputSchema: { type: "object", properties: {} },
    annotations: { category: "fabric", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "fabric_chat",
    description: "Chat completion on Cloudflare Workers AI (free-first executor order).",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string" },
        model: {
          type: "string",
          description: "Workers AI model (default @cf/meta/llama-3.3-70b-instruct-fp8-fast)",
        },
        system_prompt: { type: "string" },
        max_tokens: { type: "number", default: 1024 },
        temperature: { type: "number", default: 0.7 },
      },
      required: ["message"],
    },
    annotations: { category: "fabric", readOnlyHint: false, riskLevel: "low" },
  },
  {
    name: "fabric_embed",
    description: "Embed text via Workers AI; optionally upsert into the shared Vectorize index.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string" },
        vector_id: { type: "string" },
        metadata: { type: "object" },
      },
      required: ["text"],
    },
    annotations: { category: "fabric", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "fabric_vector_query",
    description: "Similarity query against the shared Vectorize index (tenant-isolated).",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string" },
        top_k: { type: "number", default: 10 },
      },
      required: ["text"],
    },
    annotations: { category: "fabric", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "fabric_health",
    description:
      "Probe fabric bindings (Workers AI, Vectorize, AI Search, context-fetch, spine, continuity, signals).",
    inputSchema: { type: "object", properties: {} },
    annotations: { category: "fabric", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "spine_connector_call",
    description: "Dispatch a capability to a connected provider through the connector service.",
    inputSchema: {
      type: "object",
      properties: {
        provider: { type: "string" },
        capability: { type: "string" },
        params: { type: "object" },
      },
      required: ["provider", "capability"],
    },
    annotations: { category: "connector", readOnlyHint: false, riskLevel: "medium" },
  },
  {
    name: "agents_list",
    description: "List registered agents in the agent registry.",
    inputSchema: { type: "object", properties: {} },
    annotations: { category: "a2a", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "get_available_actions",
    description:
      "List the governed semantic capabilities this tenant can prepare. Use a returned " +
      "capability id with prepare_action. Read-only.",
    inputSchema: { type: "object", properties: {} },
    annotations: { category: "governance", readOnlyHint: true, riskLevel: "low" },
  },
  {
    name: "prepare_action",
    description:
      "Express a CapabilityIntent for governed Work: WHAT should happen, not how. Governance " +
      "resolves the capability, binds route and credential owner, stores an immutable execution " +
      "plan and returns its decision. Nothing is executed. When approval is required it is a " +
      "human decision in the Workbench; a host can never approve its own plan.",
    inputSchema: {
      type: "object",
      properties: {
        capability_id: { type: "string", description: "Semantic capability id from get_available_actions" },
        intent: { type: "string", description: "Expected effect in business terms" },
        input: { type: "object", description: "Capability input (no credentials, no provider mechanics)" },
        work_id: { type: "string", description: "Canonical Work id (defaults to x-work-id)" },
        entity_id: { type: "string" },
        entity_type: { type: "string" },
        target_id: { type: "string", description: "Business target of the expected effect" },
        evidence: {
          type: "array",
          description: "Evidence refs: ids, or {id, kind, uri, captured_at, summary}",
          items: {},
        },
        idempotency_key: { type: "string" },
      },
      required: ["capability_id", "intent"],
    },
    annotations: {
      category: "governance",
      readOnlyHint: false,
      requiresApproval: true,
      riskLevel: "medium",
    },
  },
  {
    name: "get_action_plan",
    description: "Read back a governed execution plan (status, bound route, decision) by plan id.",
    inputSchema: {
      type: "object",
      properties: { plan_id: { type: "string" } },
      required: ["plan_id"],
    },
    annotations: { category: "governance", readOnlyHint: true, riskLevel: "low" },
  },
] as const;

/** Tool names handled by the dispatch table (spinetools + fabric surface). */
export const DISPATCHED_TOOLS: ReadonlySet<string> = new Set(TOOL_CATALOG.map((t) => t.name));

// ─── REST compatibility map (iw-mcppool /api/* contract) ─────────────────────

export const API_ROUTES: Record<string, string> = {
  "POST /api/kb/search": "iw_kb_search",
  "GET /api/kb/article/": "iw_kb_get", // prefix match — id from path
  "POST /api/kb/list": "iw_kb_list_recent",
  "POST /api/kb/write": "iw_kb_write",
  "POST /api/memory/conversational/read": "iw_memory_read",
  "POST /api/memory/conversational/write": "iw_memory_write",
  "POST /api/memory/org/search": "iw_org_memory_search",
  "POST /api/memory/proposals/list": "iw_proposal_list",
  "POST /api/search/semantic": "iw_semantic_search",
  "POST /api/signals/list": "iw_signal_list",
  "POST /api/spine/entity/get": "iw_spine_entity_get",
  "POST /api/spine/entity/list": "iw_spine_entity_list",
  "POST /api/spine/entity/search": "iw_spine_entity_search",
  "POST /api/twin/chat": "iw_twin_chat",
  "POST /api/twin/brief": "iw_twin_brief",
  "POST /api/workflows/trigger": "iw_workflow_trigger",
};

export function apiRouteToTool(
  method: string,
  pathname: string
): { tool: string; pathId?: string } | null {
  const exact = API_ROUTES[`${method} ${pathname}`];
  if (exact) return { tool: exact };
  if (method === "GET" && pathname.startsWith("/api/kb/article/")) {
    return { tool: "iw_kb_get", pathId: pathname.split("/").pop() };
  }
  return null;
}
