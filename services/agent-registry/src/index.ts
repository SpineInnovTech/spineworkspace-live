/**
 * Agent Registry Worker
 * 
 * Manages all agents in the IntegrateWise ecosystem.
 * Provides API for agent registration, status, and operations.
 */

interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
  DB: D1Database;
}

interface Agent {
  id: string;
  tenant_id: string;
  agent_id: string;
  agent_type: 'triage' | 'twin' | 'hermes' | 'external' | 'system';
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'maintenance';
  capabilities: string[];
  config: Record<string, any>;
  last_heartbeat: string;
  created_at: string;
  updated_at: string;
}

// ─── Default Agents ────────────────────────────────────────────────────────

const DEFAULT_AGENTS: Omit<Agent, 'id' | 'tenant_id' | 'created_at' | 'updated_at'>[] = [
  {
    agent_id: 'triage-bot',
    agent_type: 'triage',
    name: 'Triage Bot',
    description: 'External AI gateway. Sole writer to org_memory. Manages API keys.',
    status: 'active',
    capabilities: [
      'read_org_memory',
      'write_org_memory',
      'classify_content',
      'manage_api_keys',
      'enforce_governance',
    ],
    config: {
      auto_approve_threshold: 0.85,
      classification_model: 'gemini-pro',
      max_requests_per_minute: 100,
    },
    last_heartbeat: new Date().toISOString(),
  },
  {
    agent_id: 'twin',
    agent_type: 'twin',
    name: 'Twin',
    description: 'AI reasoning engine. Generates proposals, insights, and recommendations.',
    status: 'active',
    capabilities: [
      'read_org_memory',
      'read_personal_memory',
      'read_conversational_memory',
      'generate_proposals',
      'generate_insights',
      'assemble_context',
    ],
    config: {
      model: 'mimo-v2.5-pro',
      max_tokens: 4096,
      temperature: 0.7,
    },
    last_heartbeat: new Date().toISOString(),
  },
  {
    agent_id: 'hermes',
    agent_type: 'hermes',
    name: 'Hermes',
    description: 'Skill-based reasoning engine. Orchestrates skills and model routing.',
    status: 'active',
    capabilities: [
      'read_org_memory',
      'skill_reasoning',
      'model_orchestration',
      'context_assembly',
    ],
    config: {
      skill_registry_size: 148,
      loaded_skills: 116,
      model_routing: 'adaptive',
    },
    last_heartbeat: new Date().toISOString(),
  },
  {
    agent_id: 'system',
    agent_type: 'system',
    name: 'System Agent',
    description: 'Internal system agent for automated tasks and maintenance.',
    status: 'active',
    capabilities: [
      'read_org_memory',
      'write_org_memory',
      'system_maintenance',
      'health_checks',
    ],
    config: {
      heartbeat_interval_ms: 30000,
      health_check_interval_ms: 60000,
    },
    last_heartbeat: new Date().toISOString(),
  },
];

// ─── Worker ────────────────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    try {
      // Route to appropriate handler
      if (path === '/api/agents' && request.method === 'GET') {
        return await handleListAgents(env, headers);
      }
      
      if (path === '/api/agents' && request.method === 'POST') {
        return await handleRegisterAgent(request, env, headers);
      }
      
      if (path.match(/^\/api\/agents\/[^/]+$/) && request.method === 'GET') {
        const agentId = path.split('/').pop()!;
        return await handleGetAgent(agentId, env, headers);
      }
      
      if (path.match(/^\/api\/agents\/[^/]+$/) && request.method === 'PUT') {
        const agentId = path.split('/').pop()!;
        return await handleUpdateAgent(agentId, request, env, headers);
      }
      
      if (path.match(/^\/api\/agents\/[^/]+\/heartbeat$/) && request.method === 'POST') {
        const agentId = path.split('/')[3];
        return await handleHeartbeat(agentId, env, headers);
      }
      
      if (path === '/api/agents/initialize' && request.method === 'POST') {
        return await handleInitializeAgents(env, headers);
      }

      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
    } catch (error: any) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
    }
  },
};

// ─── Handlers ──────────────────────────────────────────────────────────────

async function handleListAgents(env: Env, headers: Record<string, string>): Promise<Response> {
  const { results } = await env.DB.prepare(
    'SELECT * FROM agent_registry ORDER BY created_at DESC'
  ).all();

  return new Response(JSON.stringify({ agents: results }), { headers });
}

async function handleRegisterAgent(request: Request, env: Env, headers: Record<string, string>): Promise<Response> {
  const body = await request.json() as Partial<Agent>;
  
  if (!body.agent_id || !body.agent_type || !body.name) {
    return new Response(
      JSON.stringify({ error: 'agent_id, agent_type, and name are required' }),
      { status: 400, headers }
    );
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  await env.DB.prepare(
    `INSERT INTO agent_registry (id, tenant_id, agent_id, agent_type, name, description, status, capabilities, config, last_heartbeat, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    id,
    'default', // TODO: Get from auth
    body.agent_id,
    body.agent_type,
    body.name,
    body.description || '',
    body.status || 'active',
    JSON.stringify(body.capabilities || []),
    JSON.stringify(body.config || {}),
    now,
    now,
    now
  ).run();

  return new Response(JSON.stringify({ id, agent_id: body.agent_id, status: 'registered' }), { status: 201, headers });
}

async function handleGetAgent(agentId: string, env: Env, headers: Record<string, string>): Promise<Response> {
  const { results } = await env.DB.prepare(
    'SELECT * FROM agent_registry WHERE agent_id = ?'
  ).bind(agentId).all();

  if (results.length === 0) {
    return new Response(JSON.stringify({ error: 'Agent not found' }), { status: 404, headers });
  }

  return new Response(JSON.stringify({ agent: results[0] }), { headers });
}

async function handleUpdateAgent(agentId: string, request: Request, env: Env, headers: Record<string, string>): Promise<Response> {
  const body = await request.json() as Partial<Agent>;
  const now = new Date().toISOString();

  const updates: string[] = [];
  const values: any[] = [];

  if (body.name) { updates.push('name = ?'); values.push(body.name); }
  if (body.description) { updates.push('description = ?'); values.push(body.description); }
  if (body.status) { updates.push('status = ?'); values.push(body.status); }
  if (body.capabilities) { updates.push('capabilities = ?'); values.push(JSON.stringify(body.capabilities)); }
  if (body.config) { updates.push('config = ?'); values.push(JSON.stringify(body.config)); }
  
  updates.push('updated_at = ?');
  values.push(now);
  values.push(agentId);

  await env.DB.prepare(
    `UPDATE agent_registry SET ${updates.join(', ')} WHERE agent_id = ?`
  ).bind(...values).run();

  return new Response(JSON.stringify({ agent_id: agentId, status: 'updated' }), { headers });
}

async function handleHeartbeat(agentId: string, env: Env, headers: Record<string, string>): Promise<Response> {
  const now = new Date().toISOString();

  await env.DB.prepare(
    'UPDATE agent_registry SET last_heartbeat = ?, updated_at = ? WHERE agent_id = ?'
  ).bind(now, now, agentId).run();

  return new Response(JSON.stringify({ agent_id: agentId, last_heartbeat: now }), { headers });
}

async function handleInitializeAgents(env: Env, headers: Record<string, string>): Promise<Response> {
  const now = new Date().toISOString();
  const results: string[] = [];

  for (const agent of DEFAULT_AGENTS) {
    // Check if agent already exists
    const { results: existing } = await env.DB.prepare(
      'SELECT id FROM agent_registry WHERE agent_id = ?'
    ).bind(agent.agent_id).all();

    if (existing.length === 0) {
      const id = crypto.randomUUID();
      await env.DB.prepare(
        `INSERT INTO agent_registry (id, tenant_id, agent_id, agent_type, name, description, status, capabilities, config, last_heartbeat, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        'default',
        agent.agent_id,
        agent.agent_type,
        agent.name,
        agent.description,
        agent.status,
        JSON.stringify(agent.capabilities),
        JSON.stringify(agent.config),
        now,
        now,
        now
      ).run();
      results.push(`Registered: ${agent.name}`);
    } else {
      results.push(`Exists: ${agent.name}`);
    }
  }

  return new Response(JSON.stringify({ message: 'Agents initialized', results }), { headers });
}
