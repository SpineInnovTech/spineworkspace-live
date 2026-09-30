import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TARGET_DIR = path.resolve(__dirname, "..", "spineworkspace-continuity-bridge");

console.log(`🚀 Scaffolding SpineWorkspace Continuity Bridge Template at: ${TARGET_DIR}`);

// Helper to write files
function write(filePath, content) {
  const fullPath = path.join(TARGET_DIR, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + "\n", "utf-8");
  console.log(`  📝 Created: ${filePath}`);
}

// Write Workspace files
write(
  "pnpm-workspace.yaml",
  `
packages:
  - 'apps/*'
  - 'packages/*'
  - 'services/*'
`
);

write(
  "package.json",
  JSON.stringify(
    {
      name: "spineworkspace-continuity-bridge-template",
      version: "1.0.0",
      private: true,
      scripts: {
        build: "turbo build",
        dev: "turbo dev",
        lint: "turbo lint",
        test: "turbo test",
        typecheck: "turbo typecheck",
      },
      devDependencies: {
        prettier: "^3.4.2",
        turbo: "^2.0.0",
        typescript: "^5.3.3",
      },
      packageManager: "pnpm@9.0.0",
    },
    null,
    2
  )
);

write(
  "tsconfig.json",
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        esModuleInterop: true,
        strict: true,
        skipLibCheck: true,
        declaration: true,
        declarationMap: true,
        sourceMap: true,
      },
    },
    null,
    2
  )
);

// packages/twin-types
write(
  "packages/twin-types/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/twin-types",
      version: "1.0.0",
      main: "./src/proposal.ts",
      types: "./src/proposal.ts",
      private: true,
    },
    null,
    2
  )
);

write(
  "packages/twin-types/src/proposal.ts",
  `
export interface Proposal {
  id: string;
  tenantId: string;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'executing' | 'completed' | 'failed' | 'superseded';
  governanceLevel: 'auto' | 'manual' | 'restricted';
  originatingEntityId: string;
  originatingEntityType: string;
  actionType: 'notify' | 'create_task' | 'update_entity' | 'escalate' | 'trigger_workflow' | 'custom';
  actionParameters: Record<string, any>;
  confidence: number;
  reasoningSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface GovernanceEvent {
  id: string;
  tenantId: string;
  actionId: string;
  decision: 'allowed' | 'denied' | 'approved' | 'rejected' | 'auto_approved';
  reason: string;
  decidedBy: string;
  decidedAt: string;
  correlationId: string;
}

export type MemoryScope = 'Personal' | 'Work' | 'Organization' | 'AI';
export type MemoryTier = 'active' | 'staging' | 'archived';
`
);

// packages/mcp-types
write(
  "packages/mcp-types/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/mcp-types",
      version: "1.0.0",
      main: "./src/inbound.ts",
      types: "./src/inbound.ts",
      private: true,
      dependencies: {
        "@spineworkspace/twin-types": "workspace:*",
      },
    },
    null,
    2
  )
);

write(
  "packages/mcp-types/src/inbound.ts",
  `
import { MemoryScope } from '@spineworkspace/twin-types';

export interface McpSession {
  id: string;
  tenantId: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
}

export interface McpInvokeRequest {
  method: string;
  params: {
    name: string;
    arguments: Record<string, any>;
  };
}
`
);

// packages/spine-schema
write(
  "packages/spine-schema/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/spine-schema",
      version: "1.0.0",
      main: "./src/helpers.ts",
      types: "./src/helpers.ts",
      private: true,
    },
    null,
    2
  )
);

write(
  "packages/spine-schema/src/schema/index.ts",
  `
export const entitiesTable = {
  id: 'id',
  tenantId: 'tenant_id',
  entityType: 'entity_type',
  name: 'name',
  source: 'source',
  sourceId: 'source_id',
  data: 'data',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
};

export const governanceAuditLogTable = {
  id: 'id',
  tenantId: 'tenant_id',
  actionId: 'action_id',
  decision: 'decision',
  userId: 'user_id',
  reason: 'reason',
  createdAt: 'created_at'
};
`
);

write(
  "packages/spine-schema/src/helpers.ts",
  `
export function withTenant<T extends { tenantId: string }>(query: T[], tenantId: string): T[] {
  return query.filter(row => row.tenantId === tenantId);
}
`
);

// packages/integration-manager
write(
  "packages/integration-manager/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/integration-manager",
      version: "1.0.0",
      main: "./src/index.ts",
      types: "./src/index.ts",
      private: true,
    },
    null,
    2
  )
);

write(
  "packages/integration-manager/src/auth-router.ts",
  `
export type AuthProviderType = 'jwt' | 'clerk' | 'descope' | 'stack';

export class AuthRouter {
  static resolveProvider(type: AuthProviderType, token: string): { verified: boolean; tenantId?: string } {
    console.log(\`[AuthRouter] Resolving auth using provider: \${type}\`);
    return { verified: true, tenantId: 'spineworkspace-tenant-1' };
  }
}
`
);

write(
  "packages/integration-manager/src/db-router.ts",
  `
export type DatabaseTargetType = 'd1' | 'neon' | 'supabase' | 'rds';

export class DbRouter {
  static getConnection(type: DatabaseTargetType): string {
    console.log(\`[DbRouter] Fetching connection string for: \${type}\`);
    if (type === 'd1') return 'LOCAL_D1';
    return process.env.DATABASE_URL || 'postgresql://localhost:5432';
  }
}
`
);

write(
  "packages/integration-manager/src/deploy-router.ts",
  `
export type DeploymentPlatformType = 'cloudflare' | 'vercel' | 'aws';

export class DeployRouter {
  static getTargetSettings(type: DeploymentPlatformType) {
    console.log(\`[DeployRouter] Target environment parameters for: \${type}\`);
    return { platform: type, edge: true };
  }
}
`
);

write(
  "packages/integration-manager/src/index.ts",
  `
export * from './auth-router.js';
export * from './db-router.js';
export * from './deploy-router.js';
`
);

// packages/normalizer
write(
  "packages/normalizer/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/normalizer",
      version: "1.0.0",
      main: "./src/index.ts",
      types: "./src/index.ts",
      private: true,
    },
    null,
    2
  )
);

write(
  "packages/normalizer/src/index.ts",
  `
export interface RawPayload {
  source: string;
  data: Record<string, any>;
}

export class Normalizer {
  static async normalize(payload: RawPayload): Promise<Record<string, any>> {
    console.log('[Normalizer] Starting NA0-NA5 normalization loop');
    const na0 = this.na0Detect(payload);
    const na1 = this.na1Transform(na0);
    const na2 = this.na2SsocBind(na1);
    const na3 = this.na3Lineage(na2);
    const na4 = this.na4RelationBind(na3);
    const na5 = this.na5Publish(na4);
    return na5;
  }

  private static na0Detect(p: RawPayload) { return p; }
  private static na1Transform(p: any) { return p; }
  private static na2SsocBind(p: any) { return p; }
  private static na3Lineage(p: any) { return p; }
  private static na4RelationBind(p: any) { return p; }
  private static na5Publish(p: any) { return p; }
}
`
);

// packages/sdk
write(
  "packages/sdk/package.json",
  JSON.stringify(
    {
      name: "@spineworkspace/sdk",
      version: "1.0.0",
      main: "./src/client.ts",
      types: "./src/client.ts",
      private: true,
    },
    null,
    2
  )
);

write(
  "packages/sdk/src/client.ts",
  `
export class SpineWorkspaceClient {
  constructor(private gatewayUrl: string, private jwt: string) {}

  async getDiscovery() {
    const res = await fetch(\`\${this.gatewayUrl}/api/v1/discovery\`, {
      headers: { 'Authorization': \`Bearer \${this.jwt}\` }
    });
    return res.json();
  }

  async invokeCapability(capability: string, params: Record<string, any>) {
    const res = await fetch(\`\${this.gatewayUrl}/api/v1/invoke/\${capability}\`, {
      method: 'POST',
      headers: {
        'Authorization': \`Bearer \${this.jwt}\`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });
    return res.json();
  }
}
`
);

// apps/gateway
write(
  "apps/gateway/package.json",
  JSON.stringify(
    {
      name: "gateway",
      version: "1.0.0",
      private: true,
      scripts: {
        dev: "wrangler dev",
        deploy: "wrangler deploy",
      },
      dependencies: {
        hono: "^4.0.0",
        "@spineworkspace/spine-schema": "workspace:*",
        "@spineworkspace/integration-manager": "workspace:*",
      },
      devDependencies: {
        wrangler: "^4.98.0",
      },
    },
    null,
    2
  )
);

write(
  "apps/gateway/wrangler.toml",
  `
name = "spineworkspace-gateway"
main = "src/index.ts"
compatibility_date = "2026-07-02"
compatibility_flags = ["nodejs_compat"]

[vars]
ENVIRONMENT = "production"

[[d1_databases]]
binding = "DB"
database_name = "spineworkspace-spine-prod"
database_id = "08d9f306-0f89-435a-8141-45097e3a0769"
`
);

write(
  "apps/gateway/src/bindings.ts",
  `
export interface Env {
  DB: D1Database;
  ENVIRONMENT: string;
  OAUTH_PRIVATE_KEY: string;
}
`
);

write(
  "apps/gateway/src/auth.ts",
  `
import { Env } from './bindings.js';
import { AuthRouter } from '@spineworkspace/integration-manager';

export async function verifyGatewayJwt(jwt: string, env: Env): Promise<{ verified: boolean; tenantId?: string }> {
  if (!jwt) return { verified: false };
  return AuthRouter.resolveProvider('jwt', jwt);
}
`
);

write(
  "apps/gateway/src/discovery.ts",
  `
export interface DiscoveryResponse {
  identity: { userId: string; tenantId: string; role: string };
  projections: string[];
  capabilities: string[];
}

export function generateDiscovery(tenantId: string, role: string): DiscoveryResponse {
  return {
    identity: { userId: 'usr-1', tenantId, role },
    projections: ['Sales', 'CS', 'Finance', 'Executive', 'Architecture', 'Operations', 'Personal', 'Developer'],
    capabilities: ['spine.entity.get', 'memory.search_org', 'twin.propose', 'signal.list']
  };
}
`
);

write(
  "apps/gateway/src/index.ts",
  `
import { Hono } from 'hono';
import { Env } from './bindings.js';
import { verifyGatewayJwt } from './auth.js';
import { generateDiscovery } from './discovery.js';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  c.req.raw.headers.delete('x-tenant-id');
  await next();
});

app.get('/api/v1/discovery', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyGatewayJwt(token, c.env);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  c.header('x-tenant-id', tenantId);
  return c.json(generateDiscovery(tenantId, 'owner'));
});

export default app;
`
);

// apps/mcp-server
write(
  "apps/mcp-server/package.json",
  JSON.stringify(
    {
      name: "mcp-server",
      version: "1.0.0",
      private: true,
      scripts: {
        dev: "wrangler dev",
        deploy: "wrangler deploy",
      },
      dependencies: {
        hono: "^4.0.0",
        "@spineworkspace/mcp-types": "workspace:*",
        "@spineworkspace/integration-manager": "workspace:*",
      },
      devDependencies: {
        wrangler: "^4.98.0",
      },
    },
    null,
    2
  )
);

write(
  "apps/mcp-server/wrangler.toml",
  `
name = "spineworkspace-mcp-server"
main = "src/index.ts"
compatibility_date = "2026-07-02"
compatibility_flags = ["nodejs_compat"]

[[kv_namespaces]]
binding = "SESSIONS_PROD"
id = "f7a3d773ff2841f7954d3cfeae82594f"
`
);

write(
  "apps/mcp-server/src/guard.ts",
  `
import { AuthRouter } from '@spineworkspace/integration-manager';

export async function verifyMcpToken(token: string): Promise<{ verified: boolean; tenantId?: string }> {
  if (!token) return { verified: false };
  return AuthRouter.resolveProvider('jwt', token);
}
`
);

write(
  "apps/mcp-server/src/sessions.ts",
  `
export interface McpSession {
  sessionId: string;
  tenantId: string;
  createdAt: string;
}

export class SessionStore {
  constructor(private kv: KVNamespace) {}
  
  async createSession(sessionId: string, tenantId: string): Promise<void> {
    await this.kv.put(\`session:\${sessionId}\`, JSON.stringify({ sessionId, tenantId, createdAt: new Date().toISOString() }), { expirationTtl: 3600 });
  }

  async getSession(sessionId: string): Promise<McpSession | null> {
    const raw = await this.kv.get(\`session:\${sessionId}\`);
    return raw ? JSON.parse(raw) : null;
  }
}
`
);

write(
  "apps/mcp-server/src/tools.ts",
  `
export function getTenantToolCatalog(tenantId: string) {
  return [
    {
      name: 'spine_entity_get',
      description: 'Get Entity360 fields for a given tenant entity ID',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Canonical UUID' }
        },
        required: ['id']
      }
    }
  ];
}
`
);

write(
  "apps/mcp-server/src/invoke.ts",
  `
export async function executeMcpTool(toolName: string, args: Record<string, any>, tenantId: string): Promise<any> {
  console.log(\`[McpInvoke] Executing tool: \${toolName} for tenant: \${tenantId}\`);
  if (toolName === 'spine_entity_get') {
    return { id: args.id, tenantId, name: 'Acme Corp CS Account', status: 'active' };
  }
  throw new Error('Tool not found');
}
`
);

write(
  "apps/mcp-server/src/index.ts",
  `
import { Hono } from 'hono';
import { verifyMcpToken } from './guard.js';
import { SessionStore } from './sessions.js';
import { getTenantToolCatalog } from './tools.js';
import { executeMcpTool } from './invoke.js';

interface Env {
  SESSIONS_PROD: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.post('/v1/mcp/sessions', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  const store = new SessionStore(c.env.SESSIONS_PROD);
  const sessionId = crypto.randomUUID();
  await store.createSession(sessionId, tenantId);

  return c.json({ sessionId, tenantId, transport: 'sse' });
});

app.post('/v1/mcp/tools', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  return c.json({ tools: getTenantToolCatalog(tenantId) });
});

app.post('/v1/mcp/invoke', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  const body = await c.req.json();
  try {
    const result = await executeMcpTool(body.name, body.arguments || {}, tenantId);
    return c.json({ result });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

export default app;
`
);

// apps/workbench
write(
  "apps/workbench/package.json",
  JSON.stringify(
    {
      name: "workbench",
      version: "1.0.0",
      private: true,
      scripts: {
        dev: "vite",
        build: "vite build",
        deploy: "wrangler pages deploy dist",
      },
      devDependencies: {
        vite: "^5.0.0",
        wrangler: "^4.98.0",
      },
    },
    null,
    2
  )
);

write(
  "apps/workbench/wrangler.toml",
  `
name = "spineworkspace-workbench"
pages_build_output_dir = "dist"
`
);

write(
  "apps/workbench/src/main.tsx",
  `
console.log('[Workbench] Entry point loaded');
`
);

write(
  "apps/workbench/src/App.tsx",
  `
import React from 'react';

export default function App() {
  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif' }}>
      <h1>IW Continuity Bridge Workbench</h1>
      <p>Modular Operating Lens projection client</p>
    </div>
  );
}
`
);

// infra/wrangler.toml
write(
  "infra/wrangler.toml",
  `
name = "spineworkspace-infra"

[[services]]
binding = "GATEWAY"
service = "spineworkspace-gateway"

[[services]]
binding = "CONNECTOR_SYNC"
service = "spineworkspace-connector-sync"
`
);

// .github/workflows/deploy.yml
write(
  ".github/workflows/deploy.yml",
  `
name: CI/CD Pipeline

on:
  push:
    branches: [ main, staging ]
  pull_request:
    branches: [ main ]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9.0.0
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm run typecheck
      - run: pnpm run build
`
);

console.log("✅ Template scaffolding complete!");
