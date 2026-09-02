/**
 * Vercel MCP — main entry.
 *
 * Internal MCP server for Vercel deployment, project, domain, and
 * environment variable management.
 *
 * Capabilities:
 *   deployments.*  — list, get, cancel, delete
 *   projects.*     — list, get, create, delete
 *   domains.*      — list, add, remove
 *   envs.*         — list, create, delete
 */

import { Hono } from "hono";
import { VercelClient } from "./vercel-client";

// ── Bindings ──
export interface Bindings {
  VERCEL_TOKEN?: string | { get(): Promise<string> };
  ENVIRONMENT?: string;
}

// ── Client factory ──
async function getClient(env: Bindings): Promise<VercelClient> {
  const raw = env.VERCEL_TOKEN;
  let token: string;
  if (typeof raw === "object" && raw !== null && "get" in raw) {
    token = await (raw as { get(): Promise<string> }).get();
  } else if (typeof raw === "string") {
    token = raw;
  } else {
    throw new Error("VERCEL_TOKEN not configured");
  }
  return new VercelClient(token);
}

// ── Tool dispatch ──
type ToolHandler = (client: VercelClient, args: unknown) => Promise<unknown>;

const toolMap: Record<string, ToolHandler> = {
  // Deployments
  "deployments.list": (c, a) => {
    const args = a as { projectId?: string; limit?: number };
    return c.listDeployments(args);
  },
  "deployments.get": (c, a) => {
    const args = a as { uid: string };
    return c.getDeployment(args.uid);
  },
  "deployments.cancel": (c, a) => {
    const args = a as { uid: string };
    return c.cancelDeployment(args.uid);
  },
  "deployments.delete": (c, a) => {
    const args = a as { uid: string };
    return c.deleteDeployment(args.uid);
  },

  // Projects
  "projects.list": (c) => c.listProjects(),
  "projects.get": (c, a) => {
    const args = a as { idOrName: string };
    return c.getProject(args.idOrName);
  },
  "projects.create": (c, a) => {
    const args = a as {
      name: string;
      framework?: string;
      gitRepository?: { type: string; repo: string };
    };
    return c.createProject(args);
  },
  "projects.delete": (c, a) => {
    const args = a as { idOrName: string };
    return c.deleteProject(args.idOrName);
  },

  // Domains
  "domains.list": (c, a) => {
    const args = a as { projectId: string };
    return c.listDomains(args.projectId);
  },
  "domains.add": (c, a) => {
    const args = a as { projectId: string; name: string };
    return c.addDomain(args.projectId, args.name);
  },
  "domains.remove": (c, a) => {
    const args = a as { projectId: string; name: string };
    return c.removeDomain(args.projectId, args.name);
  },

  // Environment Variables
  "envs.list": (c, a) => {
    const args = a as { projectId: string };
    return c.listEnvVars(args.projectId);
  },
  "envs.create": (c, a) => {
    const args = a as { projectId: string; key: string; value: string; targets: any[] };
    return c.createEnvVar(args.projectId, args.key, args.value, args.targets);
  },
  "envs.delete": (c, a) => {
    const args = a as { projectId: string; envId: string };
    return c.deleteEnvVar(args.projectId, args.envId);
  },
};

// ── Build app ──
function buildApp(env: Bindings) {
  const app = new Hono<{ Bindings: Bindings }>();

  // Health
  app.get("/health", async (c) => {
    try {
      const client = await getClient(env);
      const healthy = await client.health();
      return c.json({ ok: healthy });
    } catch (e: any) {
      return c.json({ ok: false, error: e.message }, 503);
    }
  });

  // MCP Pool invoke endpoint
  app.post("/invoke", async (c) => {
    let client: VercelClient;
    try {
      client = await getClient(env);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }

    const body = await c.req.json<{
      capability: string;
      args: Record<string, unknown>;
    }>();
    const { capability, args } = body;

    if (!capability) {
      return c.json({ error: "Missing 'capability'" }, 400);
    }

    const handler = toolMap[capability];
    if (!handler) {
      return c.json({ error: `Unknown capability: ${capability}` }, 400);
    }

    try {
      const result = await handler(client, args);
      return c.json({ result });
    } catch (e: any) {
      return c.json({ error: e.message }, 502);
    }
  });

  // Streamable HTTP MCP transport
  app.post("/mcp", async (c) => {
    let client: VercelClient;
    try {
      client = await getClient(env);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }

    const body = await c.req.json<{
      method: string;
      params?: { name: string; arguments?: unknown };
    }>();
    const { method, params } = body;

    if (method === "tools/list") {
      return c.json({
        tools: Object.keys(toolMap).map((name) => {
          const parts = name.split(".");
          return {
            name,
            description: `Vercel ${parts[0]}: ${parts[1]}`,
            inputSchema: { type: "object" },
          };
        }),
      });
    }

    if (method === "tools/call") {
      const toolName = params?.name ?? "";
      const handler = toolMap[toolName];
      if (!handler) {
        return c.json({ error: `Unknown tool: ${toolName}` }, 400);
      }
      try {
        const result = await handler(client, params?.arguments);
        return c.json({ result });
      } catch (e: any) {
        return c.json({ error: e.message }, 500);
      }
    }

    if (method === "resources/list") {
      return c.json({ resources: [] });
    }

    return c.json({ error: "Method not found" }, 404);
  });

  return app;
}

// ── Export ──
export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};
