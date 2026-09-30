/**
 * Twin Local Server — OpenAI-compatible API for Zed, Codex, OpenCode, etc.
 *
 * Endpoints:
 *   GET  /v1/models        — list available twin agents
 *   POST /v1/chat/completions — chat with a twin (streaming supported)
 *   POST /v1/twin/route    — route a task to the best model
 *   GET  /health           — health check
 *
 * All routing is task→capability→model. No static model assignments.
 */

import { createServer, type IncomingMessage, type ServerResponse } from "http";
import { TwinAgent } from "./agent.js";
import { CapabilityRouter, AGENT_MODES } from "./router.js";
import { SkillRegistry, skills } from "./skills.js";
import { DynamicCatalog } from "./catalog.js";

const PORT = Number(process.env.TWIN_LOCAL_PORT || 8791);
const OMNIROUTE_BASE = process.env.OMNIROUTE_BASE_URL || "http://127.0.0.1:20128/v1";

const router = new CapabilityRouter();
const skillRegistry = new SkillRegistry();
const catalog = new DynamicCatalog();

// Load local skills from ~/.agents/skills/
async function loadLocalSkills(): Promise<void> {
  try {
    const fs = await import("fs");
    const home = process.env.HOME || "";
    const skillsDir = `${home}/.agents/skills`;
    const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        await skillRegistry.loadFromDisk(entry.name);
      }
    }
    console.log(`[Skills] Loaded ${skillRegistry.list().length} skills`);
  } catch {
    console.log("[Skills] No local skills directory found, using built-in only");
  }
}

// Twin agent catalog
const TWIN_AGENTS = [
  {
    id: "twin/chat",
    name: "SpineWorkspace Interactive Pair Programmer",
    description: "Real-time interactive coding assistant with streaming",
    mode: "chat",
    channel: "human",
  },
  {
    id: "twin/triage",
    name: "SpineWorkspace Security & Risk Triage Agent",
    description: "Rapid architecture security assessment",
    mode: "triage",
    channel: "agent",
  },
  {
    id: "twin/orchestrate",
    name: "SpineWorkspace Orchestrator Agent",
    description: "Task-first capability router across free model backends",
    mode: "orchestrate",
    channel: "agent",
  },
  {
    id: "twin/task_performance",
    name: "SpineWorkspace Task Execution Agent",
    description: "Deep multi-file code implementation and tool execution",
    mode: "task_performance",
    channel: "agent",
  },
  {
    id: "twin/domain_skill",
    name: "SpineWorkspace Domain Skill Agent",
    description: "Domain skill specialist (legal, finance, etc.)",
    mode: "domain_skill",
    channel: "agent",
  },
];

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function json(res: ServerResponse, status: number, data: unknown) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
}

function sseStream(res: ServerResponse, chunks: string[], model: string) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
    "x-twin-model": model,
  });

  const id = `chatcmpl_${Date.now()}`;
  for (const chunk of chunks) {
    const sseChunk = {
      id,
      object: "chat.completion.chunk",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [{ index: 0, delta: { content: chunk }, finish_reason: null }],
    };
    res.write(`data: ${JSON.stringify(sseChunk)}\n\n`);
  }

  const finalChunk = {
    id,
    object: "chat.completion.chunk",
    created: Math.floor(Date.now() / 1000),
    model,
    choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
  };
  res.write(`data: ${JSON.stringify(finalChunk)}\n\n`);
  res.write("data: [DONE]\n\n");
  res.end();
}

async function handleChatCompletion(res: ServerResponse, body: Record<string, unknown>) {
  const model = String(body.model || "twin/chat");
  const messages = (body.messages || []) as Array<{ role: string; content: string }>;
  const stream = Boolean(body.stream);
  const maxTokens = Number(body.max_tokens || 2000);

  // Extract mode from model ID
  const mode = model.startsWith("twin/") ? model.split("/")[1] : "chat";
  const validMode = Object.keys(AGENT_MODES).includes(mode) ? mode : "chat";

  // Build prompt from messages
  const userMessages = messages.filter((m) => m.role !== "system");
  const systemMessage = messages.find((m) => m.role === "system");
  const prompt = userMessages.map((m) => `[${m.role}] ${m.content}`).join("\n");

  const agent = new TwinAgent({
    mode: validMode,
    maxTokens,
    omnirouteBase: OMNIROUTE_BASE,
  });

  if (stream) {
    // Collect all chunks then stream as SSE
    const chunks: string[] = [];
    for await (const chunk of agent.runStream(prompt)) {
      chunks.push(chunk);
    }
    const route = await router.route({ mode: validMode, channel: AGENT_MODES[validMode]?.channel });
    sseStream(res, chunks, route.modelId);
  } else {
    const result = await agent.run(prompt);
    const response = {
      id: `chatcmpl_${Date.now()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: result.model,
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: result.text },
          finish_reason: "stop",
        },
      ],
      usage: result.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      x_twin: {
        mode: validMode,
        channel: AGENT_MODES[validMode]?.channel,
        route: result.route,
        duration_ms: Math.round(result.durationMs),
      },
    };
    json(res, 200, response);
  }
}

const server = createServer(async (req, res) => {
  const path = req.url?.split("?")[0] || "";

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end();
    return;
  }

  try {
    // GET /health
    if (path === "/health" && req.method === "GET") {
      return json(res, 200, {
        ok: true,
        service: "twin-local",
        port: PORT,
        omniroute: OMNIROUTE_BASE,
      });
    }

    // GET /v1/models
    if (path === "/v1/models" && req.method === "GET") {
      return json(res, 200, {
        object: "list",
        data: TWIN_AGENTS.map((a) => ({
          id: a.id,
          name: a.name,
          description: a.description,
          object: "model",
          owned_by: "spineworkspace",
        })),
      });
    }

    // POST /v1/chat/completions
    if (path === "/v1/chat/completions" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)).toString());
      return await handleChatCompletion(res, body);
    }

    // POST /v1/twin/route — task routing only (no generation)
    if (path === "/v1/twin/route" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)).toString());
      const route = await router.route(body);
      return json(res, 200, { ok: true, route });
    }

    // GET /v1/twin/catalog — catalog info
    if (path === "/v1/twin/catalog" && req.method === "GET") {
      const snapshot = await catalog.getCatalog();
      return json(res, 200, {
        ok: true,
        fetchedAt: new Date(snapshot.fetchedAt).toISOString(),
        modelCount: snapshot.modelCount,
      });
    }

    json(res, 404, { error: "not found" });
  } catch (err) {
    console.error("[Server Error]", err);
    json(res, 500, { error: err instanceof Error ? err.message : "internal error" });
  }
});

// Boot
loadLocalSkills().then(() => {
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`\n  Twin Local — SpineWorkspace Agent Platform`);
    console.log(`  Listening on http://127.0.0.1:${PORT}`);
    console.log(`  OmniRoute: ${OMNIROUTE_BASE}`);
    console.log(`  Skills: ${skillRegistry.list().length} registered`);
    console.log(`  Agents: ${TWIN_AGENTS.map((a) => a.id).join(", ")}\n`);
  });
});
