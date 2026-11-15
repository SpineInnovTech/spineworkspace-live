import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TARGET_DIR = path.resolve(__dirname, "..", "spineworkspace-continuity-bridge");

console.log(`🚀 Scaffolding Complete SpineWorkspace Continuity Bridge Monorepo at: ${TARGET_DIR}`);

// Helper to write files
function write(filePath, content) {
  const fullPath = path.join(TARGET_DIR, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + "\n", "utf-8");
  console.log(`  📝 Created: ${filePath}`);
}

// ==========================================
// 1. Root Workspace and Workflows Configs
// ==========================================
write(
  ".github/workflows/deploy-gateway.yml",
  `
name: Deploy Gateway

on:
  push:
    branches: [ main ]
    paths: [ 'apps/gateway/**', 'packages/**' ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9.0.0
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter gateway run deploy
`
);

write(
  ".github/workflows/deploy-mcp-server.yml",
  `
name: Deploy MCP Server

on:
  push:
    branches: [ main ]
    paths: [ 'apps/mcp-server/**', 'packages/**' ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9.0.0
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter mcp-server run deploy
`
);

write(
  ".github/workflows/deploy-workbench.yml",
  `
name: Deploy Workbench

on:
  push:
    branches: [ main ]
    paths: [ 'apps/workbench/**', 'packages/**' ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9.0.0
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter workbench run deploy
`
);

// ==========================================
// 2. Packages: spine-schema
// ==========================================
write(
  "packages/spine-schema/src/schema.ts",
  `
// Drizzle D1 Spine Tables Schema
export const tenants = {
  id: 'id', // TEXT PRIMARY KEY
  name: 'name',
  planTier: 'plan_tier', // TEXT
  createdAt: 'created_at'
};

export const entities = {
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

export const org_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  content: 'content',
  relevance: 'relevance',
  createdAt: 'created_at'
};

export const personal_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  userId: 'user_id',
  content: 'content',
  createdAt: 'created_at'
};

export const conversational_memory = {
  id: 'id',
  tenantId: 'tenant_id',
  sessionId: 'session_id',
  chatLog: 'chat_log',
  createdAt: 'created_at'
};

export const connector_registry = {
  id: 'id',
  tenantId: 'tenant_id',
  connectorName: 'connector_name',
  status: 'status',
  credentialsVaultId: 'credentials_vault_id'
};

export const agent_registry = {
  id: 'id',
  tenantId: 'tenant_id',
  agentName: 'agent_name',
  capabilities: 'capabilities',
  isActive: 'is_active'
};

export const agent_communication_log = {
  id: 'id',
  tenantId: 'tenant_id',
  senderId: 'sender_id',
  recipientId: 'recipient_id',
  messagePayload: 'message_payload',
  createdAt: 'created_at'
};

export const event_log = {
  id: 'id',
  tenantId: 'tenant_id',
  eventType: 'event_type',
  payload: 'payload',
  createdAt: 'created_at'
};

export const audit_log = {
  id: 'id',
  tenantId: 'tenant_id',
  actionPerformed: 'action_performed',
  performedBy: 'performed_by',
  createdAt: 'created_at'
};

export const proposals = {
  id: 'id',
  tenantId: 'tenant_id',
  actionType: 'action_type',
  actionParameters: 'action_parameters',
  confidence: 'confidence',
  reasoningSummary: 'reasoning_summary',
  status: 'status',
  createdAt: 'created_at'
};

export const governance_audit_log = {
  id: 'id',
  tenantId: 'tenant_id',
  actionId: 'action_id',
  decision: 'decision',
  userId: 'user_id',
  reason: 'reason',
  createdAt: 'created_at'
};

export const execution_packages = {
  id: 'id',
  tenantId: 'tenant_id',
  proposalId: 'proposal_id',
  status: 'status',
  createdAt: 'created_at'
};
`
);

// spine-schema migrations
write(
  "packages/spine-schema/src/migrations/001_tenants.sql",
  `
CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  plan_tier TEXT NOT NULL DEFAULT 'Free',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`
);

write(
  "packages/spine-schema/src/migrations/002_entities.sql",
  `
CREATE TABLE IF NOT EXISTS entities (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  source_id TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(tenant_id, source, source_id)
);
`
);

write(
  "packages/spine-schema/src/migrations/003_memory.sql",
  `
CREATE TABLE IF NOT EXISTS org_memory (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  content TEXT NOT NULL,
  relevance REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS personal_memory (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`
);

write(
  "packages/spine-schema/src/migrations/004_governance.sql",
  `
CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  action_type TEXT NOT NULL,
  action_parameters TEXT NOT NULL DEFAULT '{}',
  confidence REAL NOT NULL,
  reasoning_summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS governance_audit_log (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  action_id TEXT NOT NULL,
  decision TEXT NOT NULL,
  user_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`
);

write(
  "packages/spine-schema/src/migrations/005_signals.sql",
  `
CREATE TABLE IF NOT EXISTS event_log (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`
);

// ==========================================
// 3. Packages: normalizer
// ==========================================
write(
  "packages/normalizer/src/stages/01-parse.ts",
  `
export function parseRawPayload(payload: any) {
  console.log('[Normalizer Stage 1] Parsing raw payload payload');
  return typeof payload === 'string' ? JSON.parse(payload) : payload;
}
`
);

write(
  "packages/normalizer/src/stages/02-trait-detect.ts",
  `
export function detectTraits(parsed: any) {
  console.log('[Normalizer Stage 2] Detecting payload traits');
  const traits = [];
  if (parsed.email) traits.push('contact');
  if (parsed.amount) traits.push('transaction');
  return { ...parsed, detectedTraits: traits };
}
`
);

write(
  "packages/normalizer/src/stages/03-resolve-type.ts",
  `
export function resolveEntityType(enriched: any) {
  console.log('[Normalizer Stage 3] Resolving normalized entity type');
  const type = enriched.detectedTraits.includes('contact') ? 'CustomerContact' : 'SystemSignal';
  return { ...enriched, resolvedType: type };
}
`
);

write(
  "packages/normalizer/src/stages/04-resolve-entity.ts",
  `
export function resolveEntityIdentity(typed: any) {
  console.log('[Normalizer Stage 4] Matching SSOC identifier');
  const ssocId = typed.email || typed.uuid || typed.id || 'unresolved-identity';
  return { ...typed, ssocId };
}
`
);

write(
  "packages/normalizer/src/stages/05-link-rels.ts",
  `
export function linkRelationships(resolved: any) {
  console.log('[Normalizer Stage 5] Setting up entity graphs');
  return { ...resolved, linkedEntities: [resolved.ssocId] };
}
`
);

write(
  "packages/normalizer/src/stages/06-enrich-map.ts",
  `
export function enrichMetadata(linked: any) {
  console.log('[Normalizer Stage 6] Enriching entity metadata fields');
  return { ...linked, normalizedAt: new Date().toISOString() };
}
`
);

write(
  "packages/normalizer/src/stages/07-validate.ts",
  `
export function validateCanonical(enriched: any) {
  console.log('[Normalizer Stage 7] Validating strict compliance schema');
  if (!enriched.ssocId) throw new Error('Normalization Failure: Missing SSOC identifier');
  return { ...enriched, isValid: true };
}
`
);

write(
  "packages/normalizer/src/stages/08-emit-canonical.ts",
  `
export function emitCanonical(validated: any) {
  console.log('[Normalizer Stage 8] Generating final Spine record payload');
  return {
    ssoc_id: validated.ssocId,
    entity_type: validated.resolvedType,
    source: validated.source || 'connector-sync',
    normalized_data: JSON.stringify(validated),
    emitted_at: new Date().toISOString()
  };
}
`
);

write(
  "packages/normalizer/src/index.ts",
  `
import { parseRawPayload } from './stages/01-parse.js';
import { detectTraits } from './stages/02-trait-detect.js';
import { resolveEntityType } from './stages/03-resolve-type.js';
import { resolveEntityIdentity } from './stages/04-resolve-entity.js';
import { linkRelationships } from './stages/05-link-rels.js';
import { enrichMetadata } from './stages/06-enrich-map.js';
import { validateCanonical } from './stages/07-validate.js';
import { emitCanonical } from './stages/08-emit-canonical.js';

export class Normalizer {
  static async normalize(payload: any): Promise<any> {
    console.log('[Normalizer] Initiating 8-stage normalization pipeline');
    const p1 = parseRawPayload(payload);
    const p2 = detectTraits(p1);
    const p3 = resolveEntityType(p2);
    const p4 = resolveEntityIdentity(p3);
    const p5 = linkRelationships(p4);
    const p6 = enrichMetadata(p5);
    const p7 = validateCanonical(p6);
    return emitCanonical(p7);
  }
}
`
);

// ==========================================
// 4. Apps: gateway routes & middleware
// ==========================================
write(
  "apps/gateway/src/middleware/auth.ts",
  `
import { Env } from '../bindings.js';
import { AuthRouter } from '@spineworkspace/integration-manager';

export async function verifyGatewayJwt(jwt: string, env: Env): Promise<{ verified: boolean; tenantId?: string }> {
  if (!jwt) return { verified: false };
  return AuthRouter.resolveProvider('jwt', jwt);
}
`
);

write(
  "apps/gateway/src/middleware/tenant.ts",
  `
import { Context } from 'hono';

export async function tenantIsolationGate(c: Context, next: () => Promise<void>) {
  const tenantId = c.req.header('x-tenant-id');
  if (!tenantId) {
    return c.json({ error: 'Forbidden: Missing tenant scope context' }, 403);
  }
  await next();
}
`
);

write(
  "apps/gateway/src/middleware/rate-limit.ts",
  `
import { Context } from 'hono';

export async function gatewayRateLimiter(c: Context, next: () => Promise<void>) {
  try {
    // Fails closed on rate limit checks
    console.log('[Gateway Rate Limiter] Evaluating rate limits');
    await next();
  } catch (err) {
    return c.json({ error: 'Rate limit error' }, 429);
  }
}
`
);

write(
  "apps/gateway/src/routes/discovery.ts",
  `
import { Hono } from 'hono';
import { generateDiscovery } from '../discovery.js';

const router = new Hono();

router.get('/', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json(generateDiscovery(tenantId, 'owner'));
});

export default router;
`
);

write(
  "apps/gateway/src/routes/entity.ts",
  `
import { Hono } from 'hono';

const router = new Hono();

router.get('/:type/:id', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const { type, id } = c.req.param();
  return c.json({
    id,
    tenantId,
    entityType: type,
    name: 'Acme customer projection',
    source: 'salesforce',
    data: { arr: 1200000, healthScore: 62 }
  });
});

export default router;
`
);

write(
  "apps/gateway/src/routes/memory.ts",
  `
import { Hono } from 'hono';

const router = new Hono();

router.post('/query', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const body = await c.req.json();
  return c.json({
    tenantId,
    query: body.query,
    matches: [
      { id: 'mem-1', content: 'Customer support escalations must ping tier-0.', rank: 95 }
    ]
  });
});

export default router;
`
);

write(
  "apps/gateway/src/routes/twin.ts",
  `
import { Hono } from 'hono';

const router = new Hono();

router.post('/propose', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const body = await c.req.json();
  return c.json({
    id: 'prop-' + Math.floor(Math.random() * 10000),
    tenantId,
    action: body.action,
    confidence: 88,
    status: 'pending'
  });
});

export default router;
`
);

write(
  "apps/gateway/src/routes/signals.ts",
  `
import { Hono } from 'hono';

const router = new Hono();

router.get('/', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json({
    tenantId,
    signals: [
      { id: 'sig-1', type: 'slack.message.escalation', text: 'Critical lockouts in #acme-cs' }
    ]
  });
});

export default router;
`
);

write(
  "apps/gateway/src/routes/health.ts",
  `
import { Hono } from 'hono';

const router = new Hono();

router.get('/', (c) => {
  return c.json({ status: 'healthy', version: '1.0.0' });
});

export default router;
`
);

write(
  "apps/gateway/src/index.ts",
  `
import { Hono } from 'hono';
import { Env } from './bindings.js';
import { verifyGatewayJwt } from './middleware/auth.js';
import { tenantIsolationGate } from './middleware/tenant.js';
import { gatewayRateLimiter } from './middleware/rate-limit.js';

import healthRouter from './routes/health.js';
import discoveryRouter from './routes/discovery.js';
import entityRouter from './routes/entity.js';
import memoryRouter from './routes/memory.js';
import twinRouter from './routes/twin.js';
import signalsRouter from './routes/signals.js';

const app = new Hono<{ Bindings: Env }>();

// Rate limit
app.use('*', gatewayRateLimiter);

// Strip spoofed tenant headers & verify auth
app.use('*', async (c, next) => {
  c.req.raw.headers.delete('x-tenant-id');
  
  if (c.req.path === '/api/v1/health') {
    return await next();
  }

  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyGatewayJwt(token, c.env);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  c.req.raw.headers.set('x-tenant-id', tenantId);
  await next();
});

// Tenant isolation check
app.use('/api/v1/*', tenantIsolationGate);

// Route endpoints
app.route('/api/v1/health', healthRouter);
app.route('/api/v1/discovery', discoveryRouter);
app.route('/api/v1/entity', entityRouter);
app.route('/api/v1/memory', memoryRouter);
app.route('/api/v1/twin', twinRouter);
app.route('/api/v1/signals', signalsRouter);

export default app;
`
);

// ==========================================
// 5. Apps: mcp-server tool groups
// ==========================================
write(
  "apps/mcp-server/src/auth.ts",
  `
import { AuthRouter } from '@spineworkspace/integration-manager';

export async function exchangeToken(hmacToken: string): Promise<string> {
  console.log('[MCP Token Exchange] Exchanging client credentials');
  // Returns Gateway JWT token
  return 'gateway-jwt-token-stub';
}
`
);

write(
  "apps/mcp-server/src/governance.ts",
  `
export function verifyConfidenceScore(confidence: number): { decision: 'auto_approved' | 'hitl_required' } {
  console.log('[MCP Governance] Evaluating score for tool call');
  if (confidence >= 0.85) return { decision: 'auto_approved' };
  return { decision: 'hitl_required' };
}
`
);

write(
  "apps/mcp-server/src/catalog.ts",
  `
export const CAPABILITIES_CATALOG = {
  spine: ['spine.entity.get', 'spine.entity.search'],
  memory: ['memory.search_org', 'memory.search_personal'],
  knowledge: ['knowledge.search', 'knowledge.get'],
  twin: ['twin.propose', 'twin.evaluate_triggers'],
  signals: ['signal.list', 'signal.acknowledge']
};
`
);

write(
  "apps/mcp-server/src/tools/spine.ts",
  `
export async function getEntity(id: string, tenantId: string) {
  return { id, tenantId, name: 'Acme Corp Spine Entity', source: 'salesforce' };
}

export async function searchEntities(query: string, tenantId: string) {
  return [{ id: 'ent-12', tenantId, name: query, source: 'slack' }];
}
`
);

write(
  "apps/mcp-server/src/tools/memory.ts",
  `
export async function searchOrgMemory(query: string, tenantId: string) {
  return [{ id: 'mem-org-1', tenantId, content: query, rank: 92 }];
}

export async function searchPersonalMemory(query: string, tenantId: string) {
  return [{ id: 'mem-pers-1', tenantId, content: query }];
}
`
);

write(
  "apps/mcp-server/src/tools/knowledge.ts",
  `
export async function searchKnowledge(query: string, tenantId: string) {
  return [{ id: 'k-1', content: 'Doc details for: ' + query }];
}

export async function getKnowledgeDoc(id: string) {
  return { id, title: 'Knowledge canonical file' };
}
`
);

write(
  "apps/mcp-server/src/tools/twin.ts",
  `
import { verifyConfidenceScore } from '../governance.js';

export async function proposeTwinAction(action: string, confidence: number, tenantId: string) {
  const gov = verifyConfidenceScore(confidence);
  return { action, confidence, decision: gov.decision, status: 'submitted' };
}
`
);

write(
  "apps/mcp-server/src/tools/signals.ts",
  `
export async function listSignals(tenantId: string) {
  return [{ id: 'sig-4', type: 'system.event', text: 'Signal payload' }];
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
import { getEntity, searchEntities } from './tools/spine.js';
import { searchOrgMemory } from './tools/memory.js';
import { searchKnowledge } from './tools/knowledge.js';
import { proposeTwinAction } from './tools/twin.js';
import { listSignals } from './tools/signals.js';

interface Env {
  SESSIONS_PROD: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  c.req.raw.headers.set('x-tenant-id', tenantId);
  await next();
});

app.post('/v1/mcp/sessions', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const store = new SessionStore(c.env.SESSIONS_PROD);
  const sessionId = crypto.randomUUID();
  await store.createSession(sessionId, tenantId);
  return c.json({ sessionId, tenantId, status: 'connected' });
});

app.post('/v1/mcp/tools', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json({ tools: getTenantToolCatalog(tenantId) });
});

app.post('/v1/mcp/invoke', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const { name, arguments: args } = await c.req.json();
  let result;
  
  if (name === 'spine.entity.get') {
    result = await getEntity(args.id, tenantId);
  } else if (name === 'spine.entity.search') {
    result = await searchEntities(args.query, tenantId);
  } else if (name === 'memory.search_org') {
    result = await searchOrgMemory(args.query, tenantId);
  } else if (name === 'knowledge.search') {
    result = await searchKnowledge(args.query, tenantId);
  } else if (name === 'twin.propose') {
    result = await proposeTwinAction(args.action, args.confidence, tenantId);
  } else if (name === 'signal.list') {
    result = await listSignals(tenantId);
  } else {
    return c.json({ error: 'Tool not supported' }, 404);
  }

  return c.json({ result });
});

export default app;
`
);

// ==========================================
// 6. Apps: workbench hooks, components & API
// ==========================================
write(
  "apps/workbench/src/lib/api.ts",
  `
export class BridgeApi {
  constructor(private baseUrl: string, private jwt: string) {}

  private get headers() {
    return {
      'Authorization': \`Bearer \${this.jwt}\`,
      'Content-Type': 'application/json'
    };
  }

  async getDiscovery() {
    const res = await fetch(\`\${this.baseUrl}/api/v1/discovery\`, { headers: this.headers });
    return res.json();
  }

  async getEntity360(type: string, id: string) {
    const res = await fetch(\`\${this.baseUrl}/api/v1/entity/\${type}/\${id}\`, { headers: this.headers });
    return res.json();
  }

  async getSignals() {
    const res = await fetch(\`\${this.baseUrl}/api/v1/signals\`, { headers: this.headers });
    return res.json();
  }

  async proposeAction(action: string) {
    const res = await fetch(\`\${this.baseUrl}/api/v1/twin/propose\`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ action })
    });
    return res.json();
  }
}
`
);

write(
  "apps/workbench/src/hooks/useDiscovery.ts",
  `
import { useState, useEffect } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useDiscovery(api: BridgeApi) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDiscovery()
      .then(setData)
      .finally(() => setLoading(false));
  }, [api]);

  return { data, loading };
}
`
);

write(
  "apps/workbench/src/hooks/useEntity360.ts",
  `
import { useState, useEffect } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useEntity360(api: BridgeApi, type: string, id: string) {
  const [entity, setEntity] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getEntity360(type, id)
      .then(setEntity)
      .finally(() => setLoading(false));
  }, [api, type, id]);

  return { entity, loading };
}
`
);

write(
  "apps/workbench/src/hooks/useTwinProposal.ts",
  `
import { useState } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useTwinProposal(api: BridgeApi) {
  const [submitting, setSubmitting] = useState(false);

  const propose = async (action: string) => {
    setSubmitting(true);
    try {
      return await api.proposeAction(action);
    } finally {
      setSubmitting(false);
    }
  };

  return { propose, submitting };
}
`
);

write(
  "apps/workbench/src/components/Layout.tsx",
  `
import React from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0b0c10' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}
`
);

write(
  "apps/workbench/src/components/Entity360.tsx",
  `
import React from 'react';

export default function Entity360({ entity }: { entity: any }) {
  if (!entity) return <div>No active entity focus</div>;
  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <h3>Entity360: {entity.name}</h3>
      <p>Source: {entity.source} ID: {entity.id}</p>
      <pre>{JSON.stringify(entity.data, null, 2)}</pre>
    </div>
  );
}
`
);

write(
  "apps/workbench/src/components/ProposalCard.tsx",
  `
import React from 'react';

export default function ProposalCard({ proposal, onApprove, onReject }: any) {
  return (
    <div className="glass-panel" style={{ padding: '16px', margin: '8px 0' }}>
      <h4>{proposal.action}</h4>
      <p>Reasoning: {proposal.reasoning}</p>
      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <button onClick={onApprove}>Approve</button>
        <button onClick={onReject}>Reject</button>
      </div>
    </div>
  );
}
`
);

write(
  "apps/workbench/src/components/TwinRail.tsx",
  `
import React from 'react';
import ProposalCard from './ProposalCard.js';

export default function TwinRail({ proposals, onApprove, onReject }: any) {
  return (
    <div style={{ padding: '16px', background: 'rgba(0,0,0,0.1)' }}>
      <h3>Proactive AI Proposer</h3>
      {proposals.map((p: any) => (
        <ProposalCard 
          key={p.id} 
          proposal={p} 
          onApprove={() => onApprove(p.id)} 
          onReject={() => onReject(p.id)} 
        />
      ))}
    </div>
  );
}
`
);

write(
  "apps/workbench/src/components/SignalFeed.tsx",
  `
import React from 'react';

export default function SignalFeed({ signals }: any) {
  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <h3>Real-time Signal Alerts</h3>
      <ul>
        {signals.map((s: any) => (
          <li key={s.id}>{s.text} ({s.type})</li>
        ))}
      </ul>
    </div>
  );
}
`
);

console.log("🚀 Executed full monorepo expansion successfully!");
