/**
 * Mock Platform Endpoints — Frontend Development
 *
 * These mock endpoints support frontend development when the real Platform
 * is unavailable. They follow the exact Platform contract:
 * - Same routes
 * - Same HTTP methods
 * - Same request/response schemas
 * - Same entity IDs
 * - Same status codes
 * - Same error format
 * - Same pagination
 * - Same state transitions
 * - Same loading behavior
 * - Same permission behavior
 * - Same governance states
 *
 * Usage: Set PLATFORM_MODE=mock in .env.local
 */

import { NextResponse } from "next/server";

// ─── Mock Data ─────────────────────────────────────────────────────────────

const MOCK_CONNECTORS = [
  {
    id: "hubspot",
    name: "HubSpot",
    category: "CRM",
    authType: "oauth",
    status: "connected",
    description: "CRM and marketing automation",
    capabilities: ["contacts", "deals", "companies", "tickets"],
    mcpTools: ["get_contacts", "create_deal", "update_company"],
  },
  {
    id: "slack",
    name: "Slack",
    category: "COMMUNICATION",
    authType: "oauth",
    status: "connected",
    description: "Team communication and notifications",
    capabilities: ["channels", "messages", "users"],
    mcpTools: ["send_message", "list_channels"],
  },
  {
    id: "github",
    name: "GitHub",
    category: "DEVELOPMENT",
    authType: "oauth",
    status: "disconnected",
    description: "Code repository and project management",
    capabilities: ["repos", "issues", "pull_requests"],
    mcpTools: ["list_repos", "create_issue"],
  },
  {
    id: "salesforce",
    name: "Salesforce",
    category: "CRM",
    authType: "oauth",
    status: "disconnected",
    description: "Enterprise CRM platform",
    capabilities: ["accounts", "contacts", "opportunities"],
    mcpTools: ["query_accounts", "create_opportunity"],
  },
  {
    id: "google-workspace",
    name: "Google Workspace",
    category: "PRODUCTIVITY",
    authType: "oauth",
    status: "connected",
    description: "Email, calendar, and documents",
    capabilities: ["gmail", "calendar", "drive"],
    mcpTools: ["send_email", "create_event", "list_files"],
  },
  {
    id: "notion",
    name: "Notion",
    category: "DOCUMENTATION",
    authType: "oauth",
    status: "disconnected",
    description: "Knowledge base and documentation",
    capabilities: ["pages", "databases", "blocks"],
    mcpTools: ["create_page", "query_database"],
  },
];

const MOCK_APPS = [
  {
    id: "iw-spine-network",
    name: "IntegrateWise Spine Network",
    category: "continuity",
    description: "Activate the governed continuity network",
    version: "1.0.0",
    published: true,
    onboarding_trigger: true,
  },
  {
    id: "iw-memory-hub",
    name: "Memory Hub",
    category: "memory",
    description: "Digital Memory for your organization",
    version: "1.0.0",
    published: true,
    onboarding_trigger: false,
  },
];

const MOCK_ENTITIES = [
  {
    id: "acc_001",
    type: "account",
    name: "Acme Corp",
    stage: "active",
    fields: { arr: 120000, health_score: 85, industry: "Technology" },
  },
  {
    id: "acc_002",
    type: "account",
    name: "Globex Inc",
    stage: "at-risk",
    fields: { arr: 85000, health_score: 45, industry: "Manufacturing" },
  },
  {
    id: "contact_001",
    type: "contact",
    name: "John Smith",
    stage: "active",
    fields: { email: "john@acme.com", role: "CTO" },
  },
  {
    id: "opp_001",
    type: "opportunity",
    name: "Enterprise Deal",
    stage: "qualified",
    fields: { value: 250000, probability: 60 },
  },
];

// ─── Mock Routes ───────────────────────────────────────────────────────────

/**
 * GET /api/platform/v1/connectors/catalog
 * Returns the marketplace catalog of connectors
 */
export async function GET_CONNECTORS_CATALOG() {
  return NextResponse.json({
    connectors: MOCK_CONNECTORS,
    total: MOCK_CONNECTORS.length,
    available: MOCK_CONNECTORS.filter((c) => c.status === "connected").length,
  });
}

/**
 * GET /api/platform/v1/connectors/:id
 * Returns a specific connector
 */
export async function GET_CONNECTOR(id: string) {
  const connector = MOCK_CONNECTORS.find((c) => c.id === id);
  if (!connector) {
    return NextResponse.json({ error: "Connector not found" }, { status: 404 });
  }
  return NextResponse.json(connector);
}

/**
 * POST /api/platform/v1/connectors/:id/connect
 * Initiates connection flow for a connector
 */
export async function CONNECT_CONNECTOR(id: string) {
  const connector = MOCK_CONNECTORS.find((c) => c.id === id);
  if (!connector) {
    return NextResponse.json({ error: "Connector not found" }, { status: 404 });
  }

  // Simulate OAuth flow
  return NextResponse.json({
    status: "pending",
    authUrl: `https://auth.integratewise.ai/oauth/authorize?provider=${id}`,
    connector,
  });
}

/**
 * DELETE /api/platform/v1/connectors/:id/disconnect
 * Disconnects a connector
 */
export async function DISCONNECT_CONNECTOR(id: string) {
  const connector = MOCK_CONNECTORS.find((c) => c.id === id);
  if (!connector) {
    return NextResponse.json({ error: "Connector not found" }, { status: 404 });
  }

  return NextResponse.json({
    status: "disconnected",
    connector,
  });
}

/**
 * GET /api/platform/v1/marketplace/apps
 * Returns the marketplace apps
 */
export async function GET_MARKETPLACE_APPS() {
  return NextResponse.json({
    apps: MOCK_APPS,
    total: MOCK_APPS.length,
  });
}

/**
 * POST /api/platform/v1/marketplace/install
 * Installs a marketplace app
 */
export async function INSTALL_APP(appId: string) {
  const app = MOCK_APPS.find((a) => a.id === appId);
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  return NextResponse.json({
    status: "installed",
    app,
    installationId: `inst_${Date.now()}`,
  });
}

/**
 * GET /api/platform/v1/spine/entities
 * Returns entities from the Spine
 */
export async function GET_SPINE_ENTITIES(type?: string) {
  const entities = type
    ? MOCK_ENTITIES.filter((e) => e.type === type)
    : MOCK_ENTITIES;

  return NextResponse.json({
    entities,
    total: entities.length,
  });
}

/**
 * GET /api/platform/v1/spine/entities/:id
 * Returns a specific entity
 */
export async function GET_SPINE_ENTITY(id: string) {
  const entity = MOCK_ENTITIES.find((e) => e.id === id);
  if (!entity) {
    return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  }
  return NextResponse.json(entity);
}

/**
 * GET /api/platform/v1/continuity/bridge
 * Returns the continuity bridge for an entity
 */
export async function GET_CONTINUITY_BRIDGE(entityId: string) {
  return NextResponse.json({
    entityId,
    context: {
      recentChanges: [
        { type: "update", field: "health_score", value: 85, timestamp: new Date().toISOString() },
      ],
      relatedEntities: [],
      memory: [],
    },
    capabilities: ["get_context", "get_changes", "ask_twin"],
    authority: {
      canRead: true,
      canWrite: false,
      requiresApproval: true,
    },
  });
}

/**
 * POST /api/platform/v1/ai/execute
 * Executes an AI capability
 */
export async function EXECUTE_AI_CAPABILITY(intent: string, context: Record<string, unknown>) {
  return NextResponse.json({
    status: "completed",
    result: {
      intent,
      context,
      output: `AI executed ${intent} successfully`,
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * GET /api/platform/v1/governance/approvals
 * Returns pending approvals
 */
export async function GET_GOVERNANCE_APPROVALS() {
  return NextResponse.json({
    approvals: [
      {
        id: "approval_001",
        type: "action",
        status: "pending",
        description: "Update account health score",
        requestedBy: "twin",
        createdAt: new Date().toISOString(),
      },
    ],
    total: 1,
  });
}

/**
 * POST /api/platform/v1/governance/approve
 * Approves a governance action
 */
export async function APPROVE_GOVERNANCE_ACTION(approvalId: string) {
  return NextResponse.json({
    id: approvalId,
    status: "approved",
    approvedAt: new Date().toISOString(),
  });
}
