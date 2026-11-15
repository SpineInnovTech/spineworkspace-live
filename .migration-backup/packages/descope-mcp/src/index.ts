/**
 * Descope MCP Server for SpineWorkspace
 *
 * Exposes Descope management/auth capabilities over MCP.
 *
 * Transports:
 *   MCP_TRANSPORT=stdio (default) — local stdio server for MCP clients.
 *   MCP_TRANSPORT=http            — Express server protected by Descope
 *     (@descope/mcp-express). Serves /mcp plus OAuth protected-resource
 *     and authorization-server metadata for MCP clients.
 *
 * Environment:
 *   DESCOPE_PROJECT_ID            — required for all modes
 *   DESCOPE_MANAGEMENT_KEY        — required for management tools
 *   DESCOPE_BASE_URL              — optional, defaults to https://api.descope.com
 *   SERVER_URL                    — http mode: public URL of this server
 *   DESCOPE_MCP_SERVER_WELL_KNOWN_URL — http mode: inbound-app discovery URL
 *     (https://api.descope.com/v1/apps/agentic/<project>/<mcp-server-id>/.well-known/openid-configuration)
 *   PORT                          — http mode listener port (default 3000)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import descopeClient from "@descope/node-sdk";
import { InfisicalClient } from "@infisical/sdk";
import { z } from "zod";

type DescopeMgmtClient = ReturnType<typeof descopeClient>;

// Infisical client singleton for fetching secrets.
// Auth: Machine Identity universal-auth (INFISICAL_CLIENT_ID/CLIENT_SECRET,
// repo convention) or a pre-minted access token (INFISICAL_ACCESS_TOKEN).
let infisicalClient: InfisicalClient | null = null;

function getInfisicalClient(): InfisicalClient | null {
  const clientId = process.env.INFISICAL_CLIENT_ID;
  const clientSecret = process.env.INFISICAL_CLIENT_SECRET;
  const accessToken = process.env.INFISICAL_ACCESS_TOKEN || process.env.INFISICAL_API_KEY;
  const siteUrl = process.env.INFISICAL_SITE_URL;

  if (!((clientId && clientSecret) || accessToken)) {
    return null;
  }

  if (!infisicalClient) {
    infisicalClient = new InfisicalClient({
      clientId,
      clientSecret,
      accessToken,
      siteUrl,
    });
  }
  return infisicalClient;
}

async function getConfigFromInfisical(): Promise<{
  projectId: string;
  managementKey?: string;
  baseUrl?: string;
} | null> {
  try {
    const client = getInfisicalClient();
    const projectId = process.env.INFISICAL_PROJECT_ID;
    if (!client || !projectId) return null;

    const secrets = await client.listSecrets({
      environment: process.env.INFISICAL_ENV || "dev",
      projectId,
    });
    const byKey = new Map(
      (secrets || []).map((s: { secretKey: string; secretValue: string }) => [
        s.secretKey,
        s.secretValue,
      ])
    );

    const descopeProjectId = byKey.get("DESCOPE_PROJECT_ID");
    if (!descopeProjectId) return null;

    return {
      projectId: descopeProjectId,
      managementKey: byKey.get("DESCOPE_MANAGEMENT_KEY"),
      baseUrl: byKey.get("DESCOPE_BASE_URL"),
    };
  } catch {
    return null;
  }
}

async function getClient(requireManagementKey = false): Promise<DescopeMgmtClient> {
  let projectId = process.env.DESCOPE_PROJECT_ID;
  let managementKey = process.env.DESCOPE_MANAGEMENT_KEY;
  let baseUrl = process.env.DESCOPE_BASE_URL;

  // Try fetching from Infisical if env vars are not set
  if (!projectId || !managementKey) {
    const infisicalConfig = await getConfigFromInfisical();
    if (infisicalConfig) {
      projectId = projectId || infisicalConfig.projectId;
      managementKey = managementKey || infisicalConfig.managementKey;
      baseUrl = baseUrl || infisicalConfig.baseUrl;
    }
  }

  if (!projectId) throw new Error("DESCOPE_PROJECT_ID is not set (tried Infisical)");
  if (requireManagementKey && !managementKey) {
    throw new Error("DESCOPE_MANAGEMENT_KEY is not set (tried Infisical)");
  }
  return descopeClient({ projectId, managementKey, baseUrl });
}

const ok = (data: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
    },
  ],
});

const fail = (error: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: `Error: ${error instanceof Error ? error.message : String(error)}`,
    },
  ],
  isError: true,
});

export function registerTools(server: McpServer): void {
  // SDK 1.29's dual-zod compat types (zod 3.25 merged core vs zod 4) explode
  // into TS2589 deep instantiation during registerTool overload resolution.
  // The schemas are runtime-valid — register through a loosely-typed alias.
  type LooseRegister = (
    name: string,
    config: { description: string; inputSchema?: unknown },
    handler: (...args: never[]) => unknown
  ) => void;
  const rt = (server as unknown as { registerTool: LooseRegister }).registerTool.bind(server);

  const validateSessionInput = {
    token: z.string().describe("Session JWT to validate"),
  };
  rt(
    "descope_validate_session",
    {
      description: "Validate a Descope session token and return the session info",
      inputSchema: validateSessionInput,
    },
    async ({ token }: { token: string }) => {
      try {
        const client = await getClient();
        return ok(await client.validateSession(token));
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_get_user",
    {
      description: "Load a Descope user by login ID or user ID",
      inputSchema: {
        loginIdOrUserId: z.string().describe("User login ID or user ID"),
      },
    },
    async ({ loginIdOrUserId }: { loginIdOrUserId: string }) => {
      try {
        const client = await getClient(true);
        const res = await client.management.user.load(loginIdOrUserId);
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_list_users",
    {
      description: "Search Descope users in the project",
      inputSchema: {
        limit: z.number().int().min(1).max(1000).default(100),
        page: z.number().int().min(0).default(0),
      },
    },
    async ({ limit, page }: { limit: number; page: number }) => {
      try {
        const client = await getClient(true);
        const res = await client.management.user.searchAll(undefined, undefined, limit, page);
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  const createUserInput = {
    loginId: z.string().describe("Login ID for the new user"),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    displayName: z.string().optional(),
    roles: z.array(z.string()).optional(),
  };
  rt(
    "descope_create_user",
    {
      description: "Create a Descope user (login ID is typically the email)",
      inputSchema: createUserInput,
    },
    async ({
      loginId,
      email,
      phone,
      displayName,
      roles,
    }: {
      loginId: string;
      email?: string;
      phone?: string;
      displayName?: string;
      roles?: string[];
    }) => {
      try {
        const client = await getClient(true);
        const res = await client.management.user.create(loginId, {
          email,
          phone,
          displayName,
          roles,
        });
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_list_roles",
    {
      description: "List all Descope roles in the project",
    },
    async () => {
      try {
        const client = await getClient(true);
        const res = await client.management.role.loadAll();
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_create_role",
    {
      description: "Create a Descope role",
      inputSchema: {
        name: z.string(),
        description: z.string().optional(),
        permissionNames: z.array(z.string()).optional(),
      },
    },
    async ({
      name,
      description,
      permissionNames,
    }: {
      name: string;
      description?: string;
      permissionNames?: string[];
    }) => {
      try {
        const client = await getClient(true);
        const res = await client.management.role.create(name, description, permissionNames);
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_list_inbound_apps",
    {
      description:
        "List inbound applications configured in the Descope project (MCP/OAuth clients)",
    },
    async () => {
      try {
        const client = await getClient(true);
        const res = await client.management.inboundApplication.loadAllApplications();
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );

  rt(
    "descope_get_inbound_app",
    {
      description: "Load a single Descope inbound application by ID",
      inputSchema: {
        id: z.string().describe("Inbound application ID"),
      },
    },
    async ({ id }: { id: string }) => {
      try {
        const client = await getClient(true);
        const res = await client.management.inboundApplication.loadApplication(id);
        return ok(res.data ?? res);
      } catch (error) {
        return fail(error);
      }
    }
  );
}

async function startStdio(): Promise<void> {
  const server = new McpServer({ name: "descope-mcp", version: "1.0.0" });
  registerTools(server);
  await server.connect(new StdioServerTransport());
}

async function startHttp(): Promise<void> {
  const [{ default: express }, { descopeMcpAuthRouter, DescopeMcpProvider }] = await Promise.all([
    import("express"),
    import("@descope/mcp-express"),
  ]);

  const provider = new DescopeMcpProvider({
    projectId: process.env.DESCOPE_PROJECT_ID,
    managementKey: process.env.DESCOPE_MANAGEMENT_KEY,
    serverUrl: process.env.SERVER_URL,
    baseUrl: process.env.DESCOPE_BASE_URL,
    descopeMcpServerIssuer: process.env.DESCOPE_MCP_SERVER_ISSUER,
    descopeMcpServerWellKnownUrl: process.env.DESCOPE_MCP_SERVER_WELL_KNOWN_URL,
  });

  const app = express();
  app.use(descopeMcpAuthRouter((server) => registerTools(server), provider));

  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`descope-mcp listening on :${port} — issuer ${provider.oauthMetadataIssuer}`);
  });
}

const transport = (process.env.MCP_TRANSPORT || "stdio").toLowerCase();

if (transport === "http") {
  startHttp().catch((error) => {
    console.error("Failed to start descope-mcp HTTP server:", error);
    process.exit(1);
  });
} else {
  startStdio().catch((error) => {
    console.error("Failed to start descope-mcp stdio server:", error);
    process.exit(1);
  });
}
