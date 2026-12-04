/**
 * Hermes gateway core: a minimal MCP server (JSON-RPC 2.0) that forwards work
 * from any Claude app to a Hermes Agent API server.
 *
 * Transport-free: stdio.mjs (Claude Code, Claude desktop) and worker.mjs
 * (Cloudflare Worker, for claude.ai custom connectors) both call handleRpc().
 *
 * Upstream contract (Hermes Agent "API Server" feature):
 *   POST {HERMES_API_URL}/v1/responses   Authorization: Bearer <API_SERVER_KEY>
 *   X-Hermes-Session-Key keeps one Hermes conversation per key.
 *   GET  {HERMES_API_URL}/v1/models      reachability check.
 */

export const SERVER_INFO = { name: "iw-nous-hermes-gateway", version: "0.1.0" };

const SUPPORTED_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2025-06-18";
const DEFAULT_TIMEOUT_MS = 10 * 60 * 1000;
const STATUS_TIMEOUT_MS = 15 * 1000;

export const TOOLS = [
  {
    name: "hermes_ask",
    title: "Ask Hermes",
    description:
      "Send a task or question to the user's always-on Hermes agent and return its final answer. " +
      "Hermes runs with its own tools, learned skills and memory, and does not see this chat, so write a self-contained message. " +
      "Use the same `conversation` name for the same workstream so Hermes continues that conversation.",
    inputSchema: {
      type: "object",
      properties: {
        message: {
          type: "string",
          minLength: 1,
          description: "The full, self-contained instruction or question for Hermes.",
        },
        conversation: {
          type: "string",
          description:
            "Workstream name, for example 'connector-marketplace'. The same name continues the same Hermes conversation. Defaults to 'default'.",
        },
      },
      required: ["message"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: "hermes_status",
    title: "Hermes status",
    description:
      "Check that the Hermes agent is reachable through this gateway and which models it reports. Use when hermes_ask fails.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: true },
  },
];

export class GatewayError extends Error {
  constructor(message, detail = {}) {
    super(message);
    this.name = "GatewayError";
    this.detail = detail;
  }
}

/** Reads gateway settings from an env-like object. Never logs or returns the key. */
export function loadConfig(env = {}) {
  const rawUrl = String(env.HERMES_API_URL ?? "").trim();
  const baseUrl = rawUrl.replace(/\/+$/, "").replace(/\/v1$/, "");
  const timeout = Number.parseInt(String(env.HERMES_TIMEOUT_MS ?? ""), 10);
  return {
    baseUrl,
    apiKey: String(env.HERMES_API_KEY ?? "").trim(),
    model: String(env.HERMES_MODEL ?? "").trim() || "hermes-agent",
    sessionPrefix: slug(String(env.HERMES_SESSION_PREFIX ?? "").trim() || "claude"),
    timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : DEFAULT_TIMEOUT_MS,
  };
}

/** Lists what is missing from the config, as actionable messages. */
export function configProblems(config) {
  const problems = [];
  if (!config.baseUrl) {
    problems.push(
      "HERMES_API_URL is not set. Set it to your Hermes agent's API server address (the Nous Portal agent URL, or http://localhost:8642 for a local Hermes)."
    );
  } else if (!/^https?:\/\//i.test(config.baseUrl)) {
    problems.push(`HERMES_API_URL must start with https:// or http:// (got "${config.baseUrl}").`);
  }
  if (!config.apiKey) {
    problems.push(
      "HERMES_API_KEY is not set. Use the API_SERVER_KEY configured on the Hermes agent (API_SERVER_ENABLED=true)."
    );
  }
  return problems;
}

export function slug(value) {
  const cleaned = String(value)
    .toLowerCase()
    .replace(/[^a-z0-9:_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return cleaned || "default";
}

export function sessionKeyFor(config, conversation) {
  return `${config.sessionPrefix}:${slug(conversation ?? "default")}`;
}

/** Extracts the final text from an OpenAI Responses-style (or chat-style) payload. */
export function extractText(payload) {
  if (!payload || typeof payload !== "object") return "";
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text.trim();
  }
  const parts = [];
  if (Array.isArray(payload.output)) {
    for (const item of payload.output) {
      if (!item || item.type !== "message" || !Array.isArray(item.content)) continue;
      for (const block of item.content) {
        if (block && (block.type === "output_text" || block.type === "text") && typeof block.text === "string") {
          parts.push(block.text);
        }
      }
    }
  }
  if (parts.length > 0) return parts.join("\n").trim();
  const chat = payload.choices?.[0]?.message?.content;
  return typeof chat === "string" ? chat.trim() : "";
}

async function fetchWithTimeout(fetchImpl, url, init, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new GatewayError(
        `Hermes did not answer within ${Math.round(timeoutMs / 1000)} s. The task may still be running on Hermes; ask again in the same conversation to get its result.`,
        { kind: "timeout" }
      );
    }
    throw new GatewayError(`Could not reach Hermes at ${new URL(url).origin}: ${error?.message ?? error}`, {
      kind: "network",
    });
  } finally {
    clearTimeout(timer);
  }
}

async function readErrorBody(response) {
  const text = await response.text().catch(() => "");
  return text.replace(/\s+/g, " ").slice(0, 300);
}

export async function askHermes(config, { message, conversation }, fetchImpl = fetch) {
  const problems = configProblems(config);
  if (problems.length > 0) throw new GatewayError(problems.join(" "), { kind: "config" });
  if (typeof message !== "string" || !message.trim()) {
    throw new GatewayError("`message` is required and must be non-empty text.", { kind: "input" });
  }
  const sessionKey = sessionKeyFor(config, conversation);
  const response = await fetchWithTimeout(
    fetchImpl,
    `${config.baseUrl}/v1/responses`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Hermes-Session-Key": sessionKey,
      },
      body: JSON.stringify({ model: config.model, input: message, stream: false }),
    },
    config.timeoutMs
  );
  if (!response.ok) {
    const body = await readErrorBody(response);
    const hint =
      response.status === 401 || response.status === 403
        ? " Check that HERMES_API_KEY matches the agent's API_SERVER_KEY."
        : response.status === 404
          ? " The agent may not have the API server enabled, or HERMES_API_URL points at the wrong address."
          : "";
    throw new GatewayError(`Hermes returned HTTP ${response.status}.${hint}${body ? ` Body: ${body}` : ""}`, {
      kind: "upstream",
      status: response.status,
    });
  }
  const payload = await response.json().catch(() => null);
  const text = extractText(payload);
  if (!text) {
    const keys = payload && typeof payload === "object" ? Object.keys(payload).join(", ") : typeof payload;
    throw new GatewayError(`Hermes answered without any text (response fields: ${keys}).`, { kind: "upstream" });
  }
  return { text, responseId: typeof payload.id === "string" ? payload.id : null, sessionKey };
}

export async function hermesStatus(config, fetchImpl = fetch) {
  const problems = configProblems(config);
  if (problems.length > 0) throw new GatewayError(problems.join(" "), { kind: "config" });
  const started = Date.now();
  const response = await fetchWithTimeout(
    fetchImpl,
    `${config.baseUrl}/v1/models`,
    { method: "GET", headers: { Authorization: `Bearer ${config.apiKey}`, Accept: "application/json" } },
    Math.min(config.timeoutMs, STATUS_TIMEOUT_MS)
  );
  const latencyMs = Date.now() - started;
  if (!response.ok) {
    const body = await readErrorBody(response);
    throw new GatewayError(`Hermes is reachable but returned HTTP ${response.status} for /v1/models.${body ? ` Body: ${body}` : ""}`, {
      kind: "upstream",
      status: response.status,
    });
  }
  const payload = await response.json().catch(() => null);
  const models = Array.isArray(payload?.data) ? payload.data.map((m) => m?.id).filter(Boolean) : [];
  return { origin: new URL(config.baseUrl).origin, latencyMs, models };
}

function rpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function toolText(text, isError = false) {
  return isError ? { content: [{ type: "text", text }], isError: true } : { content: [{ type: "text", text }] };
}

async function callTool(name, args, ctx) {
  try {
    if (name === "hermes_ask") {
      const { text, sessionKey } = await askHermes(ctx.config, args ?? {}, ctx.fetch);
      return toolText(`${text}\n\n— Hermes (conversation ${sessionKey})`);
    }
    const status = await hermesStatus(ctx.config, ctx.fetch);
    const models = status.models.length > 0 ? status.models.join(", ") : "none reported";
    return toolText(`Hermes is reachable at ${status.origin} (${status.latencyMs} ms). Models: ${models}.`);
  } catch (error) {
    if (error instanceof GatewayError) return toolText(error.message, true);
    throw error;
  }
}

/**
 * Handles one JSON-RPC message. Returns the response object, or null for
 * notifications (which get no response).
 * ctx: { config, fetch }
 */
export async function handleRpc(message, ctx) {
  if (!message || typeof message !== "object" || Array.isArray(message) || message.jsonrpc !== "2.0") {
    return rpcError(message?.id, -32600, "Invalid Request: expected a single JSON-RPC 2.0 object.");
  }
  const { id, method, params } = message;
  const isNotification = id === undefined || id === null;
  if (typeof method !== "string") {
    return isNotification ? null : rpcError(id, -32600, "Invalid Request: missing method.");
  }
  if (isNotification) return null;

  switch (method) {
    case "initialize": {
      const requested = params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : DEFAULT_PROTOCOL_VERSION;
      return rpcResult(id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          "Gateway to the user's Hermes agent. Use hermes_ask to hand Hermes a self-contained task; reuse one conversation name per workstream.",
      });
    }
    case "ping":
      return rpcResult(id, {});
    case "tools/list":
      return rpcResult(id, { tools: TOOLS });
    case "tools/call": {
      const name = params?.name;
      if (!TOOLS.some((tool) => tool.name === name)) {
        return rpcError(id, -32602, `Unknown tool: ${String(name)}`);
      }
      return rpcResult(id, await callTool(name, params?.arguments, ctx));
    }
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}
