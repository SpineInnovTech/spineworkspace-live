/**
 * Platform Mock API Route — Catch-All for /api/platform/v1/*
 *
 * Returns realistic mock data for every Platform capability.
 * Used when PLATFORM_MODE=mock (default).
 *
 * Route Map:
 *   /api/platform/v1/auth/*         → Auth mocks
 *   /api/platform/v1/spine/*        → Spine entity mocks
 *   /api/platform/v1/memory/*       → Memory entry mocks
 *   /api/platform/v1/continuity/*   → Continuity bundle mocks
 *   /api/platform/v1/integrations/* → Integration connection mocks
 *   /api/platform/v1/capabilities/* → Capability registry mocks
 *   /api/platform/v1/ai/*           → AI execution mocks
 *   /api/platform/v1/governance/*   → Governance proposal mocks
 *   /api/platform/v1/execution/*    → Execution plan mocks
 *   /api/platform/v1/admin/*        → Admin tenant mocks
 */

import { NextResponse } from "next/server";

export const revalidate = 0;
export const dynamic = "force-dynamic";

// ─── Route Handler ───────────────────────────────────────────────────────────

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRoute("GET", path, request);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRoute("POST", path, request);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRoute("PUT", path, request);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRoute("PATCH", path, request);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRoute("DELETE", path, request);
}

// ─── Router ──────────────────────────────────────────────────────────────────

async function handleRoute(
  method: string,
  path: string[],
  request: Request
): Promise<NextResponse> {
  const domain = path[0]; // spine, memory, continuity, etc.
  const subpath = path.slice(1).join("/");
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  try {
    switch (domain) {
      case "auth":
        return handleAuth(method, subpath, request);
      case "spine":
        return handleSpine(method, subpath, request, query);
      case "memory":
        return handleMemory(method, subpath, request, query);
      case "continuity":
        return handleContinuity(method, subpath, request);
      case "integrations":
        return handleIntegrations(method, subpath, request);
      case "capabilities":
        return handleCapabilities(method, subpath, request);
      case "ai":
        return handleAI(method, subpath, request);
      case "governance":
        return handleGovernance(method, subpath, request);
      case "execution":
        return handleExecution(method, subpath, request);
      case "admin":
        return handleAdmin(method, subpath, request);
      default:
        return NextResponse.json(
          { error: "Not found", path: `/${domain}/${subpath}` },
          { status: 404 }
        );
    }
  } catch (err) {
    return NextResponse.json(
      { error: "Internal error", message: String(err) },
      { status: 500 }
    );
  }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

function handleAuth(method: string, subpath: string, _request: Request): NextResponse {
  if (subpath === "session" && method === "GET") {
    return NextResponse.json({
      user_id: "usr_nirmal_001",
      tenant_id: "tnt_integratewise_001",
      roles: ["admin", "operator"],
      name: "Nirmal Prince J",
      email: "nirmal@integratewise.ai",
    });
  }
  if (subpath === "refresh" && method === "POST") {
    return NextResponse.json({
      access_token: "mock_jwt_token_" + Date.now(),
      expires_at: new Date(Date.now() + 3600_000).toISOString(),
    });
  }
  if (subpath === "logout" && method === "POST") {
    return new NextResponse(null, { status: 204 });
  }
  return NextResponse.json({ error: "Auth route not found" }, { status: 404 });
}

// ─── Spine ───────────────────────────────────────────────────────────────────

const MOCK_ENTITIES = [
  {
    id: "acc_northwind_001",
    object_type: "account",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Northwind Logistics",
      industry: "Supply Chain & Logistics",
      status: "active",
      arr: 120000,
      health_score: 72,
      owner: "Nirmal Prince J",
      region: "North America",
      segment: "Enterprise",
      website: "https://northwind.example.com",
      hq_city: "Seattle",
      hq_country: "US",
      employee_count: 4500,
      founded_year: 1998,
      tech_stack: ["HubSpot CRM", "Jira", "AWS", "Snowflake"],
      last_engagement: "2026-07-10T14:30:00Z",
      notes: "Critical account — webhook degradation incident in progress. Active save playbook.",
    },
    version: 5,
    created_at: "2025-11-15T08:00:00Z",
    updated_at: "2026-07-10T14:30:00Z",
    completeness_score: 92,
    fields_present: 14,
    fields_expected: 15,
  },
  {
    id: "acc_acme_002",
    object_type: "account",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Acme Corp",
      industry: "Technology",
      status: "active",
      arr: 85000,
      health_score: 88,
      owner: "Nirmal Prince J",
      region: "North America",
      segment: "Mid-Market",
      website: "https://acme.example.com",
      hq_city: "San Francisco",
      hq_country: "US",
      employee_count: 1200,
      founded_year: 2015,
      tech_stack: ["Salesforce", "Slack", "GCP"],
      last_engagement: "2026-07-11T09:15:00Z",
      notes: "Upsell opportunity — $45K expansion in negotiation. Custom billing terms pending.",
    },
    version: 3,
    created_at: "2026-01-20T10:00:00Z",
    updated_at: "2026-07-11T09:15:00Z",
    completeness_score: 85,
    fields_present: 13,
    fields_expected: 15,
  },
  {
    id: "acc_brightwave_003",
    object_type: "account",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Brightwave Solutions",
      industry: "Financial Services",
      status: "active",
      arr: 98000,
      health_score: 95,
      owner: "Nirmal Prince J",
      region: "North America",
      segment: "Enterprise",
      website: "https://brightwave.example.com",
      hq_city: "New York",
      hq_country: "US",
      employee_count: 2800,
      founded_year: 2010,
      tech_stack: ["HubSpot CRM", "Jira", "Azure", "Power BI"],
      last_engagement: "2026-07-11T11:00:00Z",
      notes: "Renewal signed — $98K ARR annual. Contract auto-ingested via DocuSign.",
    },
    version: 7,
    created_at: "2025-09-01T08:00:00Z",
    updated_at: "2026-07-11T11:00:00Z",
    completeness_score: 98,
    fields_present: 15,
    fields_expected: 15,
  },
  {
    id: "acc_cloudbridge_004",
    object_type: "account",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "CloudBridge Inc",
      industry: "Cloud Infrastructure",
      status: "at_risk",
      arr: 42000,
      health_score: 62,
      owner: "Nirmal Prince J",
      region: "EMEA",
      segment: "Mid-Market",
      website: "https://cloudbridge.example.com",
      hq_city: "London",
      hq_country: "GB",
      employee_count: 850,
      founded_year: 2018,
      tech_stack: ["HubSpot CRM", "Jira", "AWS"],
      last_engagement: "2026-06-28T16:00:00Z",
      notes: "Usage declined 25% over 14 days. Save playbook drafted by Twin. CS escalation active.",
    },
    version: 4,
    created_at: "2026-02-10T12:00:00Z",
    updated_at: "2026-07-09T08:00:00Z",
    completeness_score: 78,
    fields_present: 12,
    fields_expected: 15,
  },
  {
    id: "cnt_john_001",
    object_type: "contact",
    tenant_id: "tnt_integratewise_001",
    data: {
      first_name: "John",
      last_name: "Doe",
      email: "john@northwind.com",
      phone: "+1 555 291 9901",
      title: "VP of Engineering",
      company: "Northwind Logistics",
      account_id: "acc_northwind_001",
      department: "Engineering",
      linkedin: "https://linkedin.com/in/johndoe",
      preferred_contact: "email",
      timezone: "America/Los_Angeles",
    },
    version: 2,
    created_at: "2025-11-20T08:00:00Z",
    updated_at: "2026-07-05T10:00:00Z",
    completeness_score: 88,
    fields_present: 10,
    fields_expected: 11,
  },
  {
    id: "cnt_sarah_002",
    object_type: "contact",
    tenant_id: "tnt_integratewise_001",
    data: {
      first_name: "Sarah",
      last_name: "Connor",
      email: "sarah@acme.com",
      phone: "+1 555 882 1211",
      title: "Director of Operations",
      company: "Acme Corp",
      account_id: "acc_acme_002",
      department: "Operations",
      linkedin: "https://linkedin.com/in/sarahconnor",
      preferred_contact: "slack",
      timezone: "America/New_York",
    },
    version: 1,
    created_at: "2026-02-15T08:00:00Z",
    updated_at: "2026-07-01T14:00:00Z",
    completeness_score: 82,
    fields_present: 9,
    fields_expected: 11,
  },
  {
    id: "deal_northwind_save_001",
    object_type: "deal",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Northwind Enterprise Save",
      value: 120000,
      stage: "negotiation",
      probability: 85,
      owner: "Nirmal Prince J",
      account_id: "acc_northwind_001",
      close_date: "2026-07-31",
      pipeline: "Enterprise",
      type: "renewal",
      description: "Annual renewal with expanded webhook buffering SLA.",
      next_step: "Final approval from John Doe on custom terms.",
    },
    version: 3,
    created_at: "2026-06-01T08:00:00Z",
    updated_at: "2026-07-10T14:30:00Z",
    completeness_score: 90,
    fields_present: 10,
    fields_expected: 11,
  },
  {
    id: "deal_acme_upsell_002",
    object_type: "deal",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Acme Corp Stage 2 Upsell",
      value: 45000,
      stage: "proposal_staged",
      probability: 90,
      owner: "Hermes",
      account_id: "acc_acme_002",
      close_date: "2026-08-15",
      pipeline: "Expansion",
      type: "upsell",
      description: "Custom billing cycle integration for Stage 2 platform features.",
      next_step: "Awaiting dual-signature approval in Governance Workbench.",
    },
    version: 2,
    created_at: "2026-06-20T08:00:00Z",
    updated_at: "2026-07-11T09:15:00Z",
    completeness_score: 85,
    fields_present: 10,
    fields_expected: 11,
  },
  {
    id: "deal_brightwave_renewal_003",
    object_type: "deal",
    tenant_id: "tnt_integratewise_001",
    data: {
      name: "Brightwave SaaS Bundle Expansion",
      value: 98000,
      stage: "contract_signed",
      probability: 100,
      owner: "Nirmal Prince J",
      account_id: "acc_brightwave_003",
      close_date: "2026-07-01",
      pipeline: "Renewal",
      type: "renewal",
      description: "Annual renewal with additional SaaS bundle seats.",
      next_step: "Post-signature onboarding initiated.",
    },
    version: 5,
    created_at: "2026-04-15T08:00:00Z",
    updated_at: "2026-07-11T11:00:00Z",
    completeness_score: 100,
    fields_present: 11,
    fields_expected: 11,
  },
  {
    id: "work_webhook_fix_001",
    object_type: "work_item",
    tenant_id: "tnt_integratewise_001",
    data: {
      title: "Deploy webhook edge buffering playbook",
      status: "in_progress",
      priority: "critical",
      assignee: "Nirmal Prince J",
      related_account: "acc_northwind_001",
      due_date: "2026-07-11T11:00:00Z",
      governance_rule: "ENG-BUFFERING-THRESHOLD-2026",
      ai_recommendation: "Deploy Stage 4 edge queue extension (500ms limit)",
      description: "Northwind is losing webhook payloads on production endpoints. Execution takes 12 seconds.",
    },
    version: 1,
    created_at: "2026-07-10T15:00:00Z",
    updated_at: "2026-07-10T15:30:00Z",
    completeness_score: 80,
    fields_present: 8,
    fields_expected: 10,
  },
  {
    id: "work_acme_billing_002",
    object_type: "work_item",
    tenant_id: "tnt_integratewise_001",
    data: {
      title: "Approve $45K upsell billing schedule",
      status: "awaiting_approval",
      priority: "high",
      assignee: "Nirmal Prince J",
      related_account: "acc_acme_002",
      due_date: "2026-07-11T14:00:00Z",
      governance_rule: "FIN-CUSTOM-ARR-APPROVALS",
      ai_recommendation: "Approve with 30-day default buffer",
      description: "Acme Corp requested custom billing cycle integration to close before Q2 review.",
    },
    version: 1,
    created_at: "2026-07-11T08:00:00Z",
    updated_at: "2026-07-11T08:00:00Z",
    completeness_score: 85,
    fields_present: 9,
    fields_expected: 10,
  },
  {
    id: "work_cloudbridge_save_003",
    object_type: "work_item",
    tenant_id: "tnt_integratewise_001",
    data: {
      title: "Initiate save playbook for CloudBridge",
      status: "staged",
      priority: "high",
      assignee: "Hermes",
      related_account: "acc_cloudbridge_004",
      due_date: "2026-07-11T17:00:00Z",
      governance_rule: "CS-ESC-PROCEDURE-V2",
      ai_recommendation: "Draft usage drop email + Schedule CSM triage",
      description: "Active usage has declined 25% over 14 days. Rule CS-USAGE-ALERT was triggered.",
    },
    version: 2,
    created_at: "2026-07-09T10:00:00Z",
    updated_at: "2026-07-10T12:00:00Z",
    completeness_score: 75,
    fields_present: 8,
    fields_expected: 10,
  },
];

const MOCK_ENTITY_360: Record<string, unknown> = {
  ...MOCK_ENTITIES[0],
  signals: [
    {
      id: "sig_nw_001",
      type: "client_risk",
      severity: "high",
      message: "Webhook drop rate exceeded 8% threshold in Stage 4 pipeline",
      created_at: "2026-07-10T14:20:00Z",
    },
    {
      id: "sig_nw_002",
      type: "approval_pending",
      severity: "high",
      message: "ARR expansion of $120K renewal requires governance approval",
      created_at: "2026-07-10T14:25:00Z",
    },
  ],
  memories: [
    {
      id: "mem_nw_001",
      title: "Northwind Buffering Override Agreement",
      category: "Decisions",
      content: "Agreed with Northwind Director of Eng to expand the edge buffer limit to 500ms during congestion windows.",
      author: "Nirmal Prince J",
      created_at: "2026-06-01T10:00:00Z",
    },
  ],
  integrations: [
    {
      id: "int_nw_hubspot",
      provider: "hubspot",
      status: "connected",
      last_sync_at: "2026-07-10T14:29:00Z",
    },
    {
      id: "int_nw_jira",
      provider: "jira",
      status: "connected",
      last_sync_at: "2026-07-10T14:25:00Z",
    },
  ],
  governance: {
    rules_applied: ["ENG-BUFFERING-THRESHOLD-2026", "CS-ESC-PROCEDURE-V2"],
    approvals_pending: 1,
    approvals_completed: 3,
  },
  timeline: [
    {
      id: "evt_001",
      type: "signal",
      message: "Webhook degradation signal triggered",
      actor: "system",
      created_at: "2026-07-10T14:20:00Z",
    },
    {
      id: "evt_002",
      type: "memory",
      message: "Buffering override agreement documented",
      actor: "Nirmal Prince J",
      created_at: "2026-06-01T10:00:00Z",
    },
    {
      id: "evt_003",
      type: "governance",
      message: "Save playbook staged in Governance Workbench",
      actor: "Hermes",
      created_at: "2026-07-10T15:00:00Z",
    },
  ],
};

function handleSpine(
  method: string,
  subpath: string,
  _request: Request,
  query: Record<string, string>
): NextResponse {
  // GET /spine/entities — list entities
  if (subpath === "" || subpath === undefined) {
    let entities = [...MOCK_ENTITIES];
    if (query.type) {
      entities = entities.filter((e) => e.object_type === query.type);
    }
    if (query.limit) {
      entities = entities.slice(0, parseInt(query.limit));
    }
    return NextResponse.json(entities);
  }

  // POST /spine/entities — create entity
  if (subpath === "" && method === "POST") {
    return NextResponse.json(
      {
        id: "acc_new_" + Date.now(),
        object_type: "account",
        tenant_id: "tnt_integratewise_001",
        data: {},
        version: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        completeness_score: 0,
        fields_present: 0,
        fields_expected: 15,
      },
      { status: 201 }
    );
  }

  // GET /spine/entities/:id — get single entity (Entity360)
  const entityMatch = subpath.match(/^entities\/([^/]+)$/);
  if (entityMatch) {
    const id = entityMatch[1];
    const entity = MOCK_ENTITIES.find((e) => e.id === id);
    if (entity) {
      return NextResponse.json({ ...entity, ...MOCK_ENTITY_360, id });
    }
    // Return Entity360 for any entity ID
    return NextResponse.json({
      ...MOCK_ENTITIES[0],
      ...MOCK_ENTITY_360,
      id,
      data: { ...MOCK_ENTITIES[0].data, name: `Entity ${id}` },
    });
  }

  // PUT /spine/entities/:id — update entity
  if (subpath.startsWith("entities/") && method === "PUT") {
    const id = subpath.split("/")[1];
    return NextResponse.json({
      id,
      object_type: "account",
      tenant_id: "tnt_integratewise_001",
      data: { name: "Updated Entity" },
      version: 2,
      created_at: "2026-07-10T08:00:00Z",
      updated_at: new Date().toISOString(),
    });
  }

  // DELETE /spine/entities/:id
  if (subpath.startsWith("entities/") && method === "DELETE") {
    return new NextResponse(null, { status: 204 });
  }

  // GET /spine/entities/:id/completeness
  const completenessMatch = subpath.match(/^entities\/([^/]+)\/completeness$/);
  if (completenessMatch) {
    return NextResponse.json({
      score: 88,
      fields_present: 13,
      fields_expected: 15,
      missing_required: ["regulatory_id"],
      missing_optional: ["parent_company", "subsidiary_of"],
    });
  }

  // GET /spine/schema/:type
  const schemaMatch = subpath.match(/^schema\/(.+)$/);
  if (schemaMatch) {
    const objectType = schemaMatch[1];
    return NextResponse.json({
      object_type: objectType,
      fields: [
        { name: "name", type: "string", required: true, description: "Entity name" },
        { name: "industry", type: "string", required: false, description: "Industry vertical" },
        { name: "status", type: "enum", required: true, description: "Entity status" },
        { name: "arr", type: "number", required: false, description: "Annual recurring revenue" },
        { name: "health_score", type: "number", required: false, description: "Health score (0-100)" },
        { name: "owner", type: "string", required: true, description: "Account owner" },
        { name: "region", type: "string", required: false, description: "Geographic region" },
        { name: "segment", type: "enum", required: false, description: "Customer segment" },
        { name: "website", type: "url", required: false, description: "Company website" },
        { name: "hq_city", type: "string", required: false, description: "Headquarters city" },
        { name: "hq_country", type: "string", required: false, description: "Headquarters country" },
        { name: "employee_count", type: "number", required: false, description: "Number of employees" },
        { name: "founded_year", type: "number", required: false, description: "Year founded" },
        { name: "tech_stack", type: "array", required: false, description: "Technologies used" },
        { name: "last_engagement", type: "datetime", required: false, description: "Last engagement timestamp" },
      ],
    });
  }

  return NextResponse.json({ error: "Spine route not found", path: subpath }, { status: 404 });
}

// ─── Memory ──────────────────────────────────────────────────────────────────

const MOCK_MEMORY_ENTRIES = [
  {
    id: "mem_northwind_buffering_001",
    title: "Northwind Buffering Override Agreement",
    category: "Decisions",
    content: "Agreed with Northwind Director of Eng to expand the edge buffer limit to 500ms during congestion windows. Autoclassified by Triage Bot.",
    author: "Nirmal Prince J",
    version: 2,
    governance_state: "published",
    created_at: "2026-06-01T10:00:00Z",
    updated_at: "2026-06-15T14:00:00Z",
    tags: ["buffering", "northwind", "eng-ops", "sla"],
    related_entity_ids: ["acc_northwind_001", "work_webhook_fix_001"],
  },
  {
    id: "mem_double_write_strategy_002",
    title: "Double-Write Synchronization Strategy",
    category: "Workflows",
    content: "Ensure all Org Memory writes commit concurrently to the vector database for searches and physical markdown files for archiving. Dual-write path: D1 → Vectorize + R2 markdown archive.",
    author: "Hermes Operator",
    version: 1,
    governance_state: "published",
    created_at: "2026-05-28T08:00:00Z",
    updated_at: "2026-05-28T08:00:00Z",
    tags: ["dual-write", "vectorize", "d1", "r2", "architecture"],
    related_entity_ids: [],
  },
  {
    id: "mem_arr_approval_guardrails_003",
    title: "ARR Expansion Approval Guardrails",
    category: "Institutional Rules",
    content: "No ARR adjustment over $25K should bypass the dual-signature workflow. Prevents immediate, unreviewed updates to Cloudflare edge cache. Governance rule: FIN-CUSTOM-ARR-APPROVALS.",
    author: "Nirmal Prince J",
    version: 3,
    governance_state: "published",
    created_at: "2026-05-25T12:00:00Z",
    updated_at: "2026-06-20T09:00:00Z",
    tags: ["arr", "governance", "finance", "dual-signature"],
    related_entity_ids: ["deal_acme_upsell_002"],
  },
  {
    id: "mem_acme_exec_preferences_004",
    title: "Acme Executive Communications Preferences",
    category: "Preferences",
    content: "Prefers dense technical logs attached directly to summaries. Avoid sales terminology and prioritize diagnostic dashboards.",
    author: "Twin Engine",
    version: 1,
    governance_state: "staging",
    created_at: "2026-06-02T14:00:00Z",
    updated_at: "2026-06-02T14:00:00Z",
    tags: ["acme", "preferences", "communications"],
    related_entity_ids: ["acc_acme_002", "cnt_sarah_002"],
  },
  {
    id: "mem_cs_buffering_rule_005",
    title: "CS-BUFFERING-01 Regional Cache Ruleset",
    category: "Institutional Rules",
    content: "When webhook drop rate exceeds 5% over a 5-minute interval, the Twin MUST stage an edge buffering expansion playbook with dual-write replication to regional D1 cache.",
    author: "System",
    version: 2,
    governance_state: "published",
    created_at: "2026-04-15T08:00:00Z",
    updated_at: "2026-06-01T10:00:00Z",
    tags: ["buffering", "cs", "webhook", "d1", "regional-cache"],
    related_entity_ids: ["acc_northwind_001"],
  },
];

function handleMemory(
  method: string,
  subpath: string,
  _request: Request,
  query: Record<string, string>
): NextResponse {
  // GET /memory/entries — list entries
  if (subpath === "entries" && method === "GET") {
    let entries = [...MOCK_MEMORY_ENTRIES];
    if (query.category) {
      entries = entries.filter((e) => e.category === query.category);
    }
    if (query.query || query.q) {
      const q = (query.query || query.q).toLowerCase();
      entries = entries.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some((t) => t.includes(q))
      );
    }
    if (query.limit) {
      entries = entries.slice(0, parseInt(query.limit));
    }
    return NextResponse.json(entries);
  }

  // POST /memory/entries — create entry
  if (subpath === "entries" && method === "POST") {
    return NextResponse.json(
      {
        id: "mem_" + Date.now(),
        ..._request.body,
        version: 1,
        governance_state: "staging",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  }

  // GET /memory/entries/:id
  const entryMatch = subpath.match(/^entries\/([^/]+)$/);
  if (entryMatch && method === "GET") {
    const id = entryMatch[1];
    const entry = MOCK_MEMORY_ENTRIES.find((e) => e.id === id);
    return NextResponse.json(entry || MOCK_MEMORY_ENTRIES[0]);
  }

  // PUT /memory/entries/:id
  if (entryMatch && method === "PUT") {
    const id = entryMatch[1];
    return NextResponse.json({
      ...MOCK_MEMORY_ENTRIES[0],
      id,
      updated_at: new Date().toISOString(),
      version: MOCK_MEMORY_ENTRIES[0].version + 1,
    });
  }

  // GET /memory/search
  if (subpath === "search") {
    const q = (query.q || "").toLowerCase();
    const results = MOCK_MEMORY_ENTRIES.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q)
    );
    return NextResponse.json({ results, total: results.length });
  }

  // GET /memory/proposals
  if (subpath === "proposals") {
    return NextResponse.json([
      {
        id: "prop_acme_exec_001",
        entry: MOCK_MEMORY_ENTRIES[3],
        proposed_by: "Twin Engine",
        reason: "Auto-extracted from executive conversation patterns",
        status: "pending",
        created_at: "2026-06-02T14:00:00Z",
      },
    ]);
  }

  return NextResponse.json({ error: "Memory route not found", path: subpath }, { status: 404 });
}

// ─── Continuity ──────────────────────────────────────────────────────────────

function handleContinuity(method: string, subpath: string, _request: Request): NextResponse {
  // POST /continuity/bundle — get continuity bundle
  if (subpath === "bundle") {
    return NextResponse.json({
      id: "bundle_" + Date.now(),
      tenant_id: "tnt_integratewise_001",
      entities: MOCK_ENTITIES.slice(0, 4),
      active_signals: [
        {
          id: "sig_nw_001",
          type: "client_risk",
          severity: "high",
          message: "Webhook drop rate exceeded 8% threshold",
          created_at: "2026-07-10T14:20:00Z",
        },
        {
          id: "sig_cb_001",
          type: "overdue",
          severity: "high",
          message: "Security policy review overdue for CloudBridge by 3 days",
          created_at: "2026-07-08T08:00:00Z",
        },
      ],
      pending_proposals: [
        {
          id: "prop_acme_exec_001",
          entry: MOCK_MEMORY_ENTRIES[3],
          proposed_by: "Twin Engine",
          reason: "Auto-extracted from executive conversation patterns",
          status: "pending",
          created_at: "2026-06-02T14:00:00Z",
        },
      ],
      context_window: [
        {
          key: "active_incident",
          value: { account: "Northwind Logistics", issue: "webhook_degradation", severity: "high" },
          source: "spine:acc_northwind_001",
          updated_at: "2026-07-10T14:30:00Z",
        },
        {
          key: "pending_approvals",
          value: { count: 2, items: ["acme_upsell_45k", "webhook_buffer_expansion"] },
          source: "governance:queue",
          updated_at: "2026-07-11T08:00:00Z",
        },
        {
          key: "today_focus",
          value: { blocks: ["webhook_fix", "governance_review"] },
          source: "twin:schedule",
          updated_at: "2026-07-11T06:00:00Z",
        },
      ],
      generated_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 3600_000).toISOString(),
    });
  }

  // GET /continuity/context — get context window
  if (subpath === "context" && method === "GET") {
    return NextResponse.json([
      {
        key: "active_incident",
        value: { account: "Northwind Logistics", issue: "webhook_degradation", severity: "high" },
        source: "spine:acc_northwind_001",
        updated_at: "2026-07-10T14:30:00Z",
      },
      {
        key: "pending_approvals",
        value: { count: 2, items: ["acme_upsell_45k", "webhook_buffer_expansion"] },
        source: "governance:queue",
        updated_at: "2026-07-11T08:00:00Z",
      },
    ]);
  }

  // PUT /continuity/context
  if (subpath === "context" && method === "PUT") {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json({ error: "Continuity route not found" }, { status: 404 });
}

// ─── Integrations ────────────────────────────────────────────────────────────

const MOCK_CONNECTIONS = [
  {
    id: "conn_hubspot_001",
    provider: "hubspot",
    label: "HubSpot CRM",
    status: "connected",
    health: 95,
    last_sync_at: "2026-07-11T11:30:00Z",
    latency_ms: 42,
    sync_count: 1247,
    error_count: 3,
    config: { sync_contacts: true, sync_deals: true, sync_tickets: true, sync_interval: "5m" },
  },
  {
    id: "conn_jira_002",
    provider: "jira",
    label: "Jira Software",
    status: "connected",
    health: 92,
    last_sync_at: "2026-07-11T11:25:00Z",
    latency_ms: 120,
    sync_count: 856,
    error_count: 1,
    config: { projects: ["NW", "AC", "BW"], sync_interval: "10m" },
  },
  {
    id: "conn_salesforce_003",
    provider: "salesforce",
    label: "Salesforce Core",
    status: "syncing",
    health: 78,
    last_sync_at: "2026-07-11T11:20:00Z",
    latency_ms: 280,
    sync_count: 432,
    error_count: 12,
    config: { objects: ["Account", "Contact", "Opportunity"], sync_interval: "15m" },
  },
  {
    id: "conn_docusign_004",
    provider: "docusign",
    label: "DocuSign Signatures",
    status: "connected",
    health: 88,
    last_sync_at: "2026-07-11T11:00:00Z",
    latency_ms: 95,
    sync_count: 67,
    error_count: 0,
    config: { auto_ingest: true, signing_notification: true },
  },
  {
    id: "conn_slack_005",
    provider: "slack",
    label: "Slack Hook",
    status: "connected",
    health: 99,
    last_sync_at: "2026-07-11T11:32:00Z",
    latency_ms: 35,
    sync_count: 3420,
    error_count: 0,
    config: { channels: ["#incidents", "#governance", "#cs-alerts"], webhook_url: "***" },
  },
  {
    id: "conn_coda_006",
    provider: "coda",
    label: "Coda Docs",
    status: "error",
    health: 32,
    last_sync_at: "2026-07-11T09:15:00Z",
    latency_ms: 820,
    sync_count: 124,
    error_count: 8,
    config: { docs: ["playbooks", "governance-rules", "incident-runbooks"] },
  },
];

function handleIntegrations(
  method: string,
  subpath: string,
  _request: Request
): NextResponse {
  // GET /integrations/connections
  if (subpath === "connections") {
    return NextResponse.json(MOCK_CONNECTIONS);
  }

  // GET /integrations/connections/:id
  const connMatch = subpath.match(/^connections\/([^/]+)$/);
  if (connMatch && method === "GET") {
    const id = connMatch[1];
    const conn = MOCK_CONNECTIONS.find((c) => c.id === id);
    return NextResponse.json(conn || MOCK_CONNECTIONS[0]);
  }

  // POST /integrations/connections/:id/disconnect
  if (subpath.match(/^connections\/[^/]+\/disconnect$/)) {
    return new NextResponse(null, { status: 204 });
  }

  // POST /integrations/connections/:id/sync
  if (subpath.match(/^connections\/[^/]+\/sync$/)) {
    return NextResponse.json({ status: "sync_initiated", estimated_time_ms: 30000 });
  }

  // POST /integrations/connect
  if (subpath === "connect") {
    return NextResponse.json({
      id: "conn_new_" + Date.now(),
      provider: "new_provider",
      label: "New Connection",
      status: "connected",
      health: 100,
      last_sync_at: new Date().toISOString(),
      latency_ms: 50,
      sync_count: 0,
      error_count: 0,
      config: {},
    });
  }

  // GET /integrations/catalog
  if (subpath === "catalog") {
    return NextResponse.json([
      { id: "cat_hubspot", provider: "hubspot", label: "HubSpot", category: "CRM", logo_url: "/logos/hubspot.svg", description: "HubSpot CRM integration", connected: true },
      { id: "cat_jira", provider: "jira", label: "Jira", category: "Project Management", logo_url: "/logos/jira.svg", description: "Atlassian Jira integration", connected: true },
      { id: "cat_salesforce", provider: "salesforce", label: "Salesforce", category: "CRM", logo_url: "/logos/salesforce.svg", description: "Salesforce CRM integration", connected: true },
      { id: "cat_docusign", provider: "docusign", label: "DocuSign", category: "E-Signature", logo_url: "/logos/docusign.svg", description: "DocuSign e-signature integration", connected: true },
      { id: "cat_slack", provider: "slack", label: "Slack", category: "Communication", logo_url: "/logos/slack.svg", description: "Slack integration", connected: true },
      { id: "cat_coda", provider: "coda", label: "Coda", category: "Documentation", logo_url: "/logos/coda.svg", description: "Coda documentation integration", connected: true },
      { id: "cat_gmail", provider: "gmail", label: "Gmail", category: "Email", logo_url: "/logos/gmail.svg", description: "Gmail integration", connected: false },
      { id: "cat_notion", provider: "notion", label: "Notion", category: "Documentation", logo_url: "/logos/notion.svg", description: "Notion integration", connected: false },
    ]);
  }

  return NextResponse.json({ error: "Integration route not found" }, { status: 404 });
}

// ─── Capabilities ────────────────────────────────────────────────────────────

const MOCK_CAPABILITY_REGISTRY = {
  capabilities: [
    {
      id: "cap_anomaly_detector_001",
      name: "Anomaly Detector",
      description: "Surfaces telemetry drops and performance slips dynamically across integrated systems.",
      domain: "intelligence",
      version: "2.1.0",
      enabled: true,
      requires_approval: false,
      input_schema: { type: "object", properties: { source: { type: "string" }, time_range: { type: "string" } } },
      output_schema: { type: "object", properties: { anomalies: { type: "array" }, score: { type: "number" } } },
    },
    {
      id: "cap_contract_summarizer_002",
      name: "Contract Summarizer",
      description: "Pulls terms, obligations, and custom billing models from PDF documents.",
      domain: "knowledge",
      version: "1.3.0",
      enabled: true,
      requires_approval: false,
      input_schema: { type: "object", properties: { document_url: { type: "string" }, format: { type: "string" } } },
      output_schema: { type: "object", properties: { summary: { type: "string" }, terms: { type: "array" } } },
    },
    {
      id: "cap_risk_predictor_003",
      name: "Risk Predictor",
      description: "Predicts retention slippage based on support spikes and usage drops.",
      domain: "customer-success",
      version: "1.0.2",
      enabled: true,
      requires_approval: true,
      input_schema: { type: "object", properties: { entity_id: { type: "string" }, horizon_days: { type: "number" } } },
      output_schema: { type: "object", properties: { risk_score: { type: "number" }, factors: { type: "array" } } },
    },
    {
      id: "cap_playbook_builder_004",
      name: "Playbook Builder",
      description: "Generates functional, safe playbook schemas for edge deployment with governance checks.",
      domain: "execution",
      version: "1.5.0",
      enabled: true,
      requires_approval: true,
      input_schema: { type: "object", properties: { objective: { type: "string" }, constraints: { type: "object" } } },
      output_schema: { type: "object", properties: { playbook: { type: "object" }, estimated_impact: { type: "string" } } },
    },
    {
      id: "cap_context_to_truth_005",
      name: "Context-to-Truth",
      description: "Pushes AI chat insights back to Spine as verified context entries.",
      domain: "continuity",
      version: "1.0.0",
      enabled: true,
      requires_approval: true,
      input_schema: { type: "object", properties: { session_id: { type: "string" }, entities: { type: "array" }, confidence: { type: "number" } } },
      output_schema: { type: "object", properties: { entries_created: { type: "number" }, lineage_id: { type: "string" } } },
    },
    {
      id: "cap_webhook_buffer_006",
      name: "Webhook Edge Buffer",
      description: "Dynamically expands webhook buffering limits during congestion windows.",
      domain: "engineering",
      version: "2.0.0",
      enabled: true,
      requires_approval: true,
      input_schema: { type: "object", properties: { endpoint: { type: "string" }, buffer_ms: { type: "number" }, region: { type: "string" } } },
      output_schema: { type: "object", properties: { status: { type: "string" }, new_limit_ms: { type: "number" } } },
    },
  ],
  version: "3.6.0",
  updated_at: "2026-07-11T08:00:00Z",
};

function handleCapabilities(
  method: string,
  subpath: string,
  _request: Request
): NextResponse {
  // GET /capabilities/registry
  if (subpath === "registry") {
    return NextResponse.json(MOCK_CAPABILITY_REGISTRY);
  }

  // GET /capabilities/:id
  const capMatch = subpath.match(/^([^/]+)$/);
  if (capMatch && method === "GET") {
    const id = capMatch[1];
    const cap = MOCK_CAPABILITY_REGISTRY.capabilities.find((c) => c.id === id);
    return NextResponse.json(cap || MOCK_CAPABILITY_REGISTRY.capabilities[0]);
  }

  // POST /capabilities/:id/toggle
  if (subpath.match(/\/toggle$/)) {
    return NextResponse.json({
      ...MOCK_CAPABILITY_REGISTRY.capabilities[0],
      enabled: true,
    });
  }

  return NextResponse.json({ error: "Capability route not found" }, { status: 404 });
}

// ─── AI ──────────────────────────────────────────────────────────────────────

function handleAI(method: string, subpath: string, request: Request): NextResponse {
  // POST /ai/execute
  if (subpath === "execute" && method === "POST") {
    return NextResponse.json({
      id: "ai_exec_" + Date.now(),
      capability_id: "cap_anomaly_detector_001",
      status: "completed",
      output: {
        anomalies: [
          { type: "webhook_drop", severity: "high", message: "Stage 4 drop rate 8.2%", affected_endpoints: 3 },
          { type: "latency_spike", severity: "medium", message: "Salesforce sync latency increased to 280ms", affected_endpoints: 1 },
        ],
        score: 0.87,
        summary: "Detected 2 anomalies in the last hour. Webhook degradation is the primary concern.",
      },
      confidence: 0.87,
      model: "cf-llama-3.1-70b",
      execution_time_ms: 1250,
      audit_trail_id: "audit_ai_" + Date.now(),
    });
  }

  return NextResponse.json({ error: "AI route not found" }, { status: 404 });
}

// ─── Governance ──────────────────────────────────────────────────────────────

const MOCK_PROPOSALS = [
  {
    id: "prop_buffer_policy_001",
    title: "Promote Webhook Buffer Policy to Org Rules",
    type: "policy_change",
    description: "Raise default webhook buffering limit from 50ms to 200ms dynamically for high-frequency channels.",
    proposed_by: "Twin Engine (reasoner-3.6)",
    status: "pending",
    score: 0.94,
    evidence: ["Production telemetry from pipeline.service", "Webhook drop rate correlation analysis"],
    rule_applied: "ENG-BUFFERING-THRESHOLD-2026",
    lineage_id: "lin_8891",
    created_at: "2026-07-10T14:30:00Z",
  },
  {
    id: "prop_acme_billing_002",
    title: "Approve Custom Billing Schema for Acme Corp",
    type: "schema_change",
    description: 'Add field "override_billing_terms_v2" to core Spine DB records for Acme and child accounts.',
    proposed_by: "Hermes (Operator)",
    status: "pending",
    score: 0.88,
    evidence: ["Gmail contract confirmation & HubSpot Deal #9918", "Acme Corp request log"],
    rule_applied: "FIN-CUSTOM-ARR-APPROVALS",
    lineage_id: "lin_8892",
    created_at: "2026-07-11T08:00:00Z",
  },
  {
    id: "prop_cloudbridge_save_003",
    title: "Execute Save Playbook for CloudBridge",
    type: "execution_request",
    description: "Deploy usage-drop save playbook: draft outreach email + schedule CSM triage meeting.",
    proposed_by: "Twin Engine (reasoner-3.6)",
    status: "approved",
    score: 0.91,
    evidence: ["Usage telemetry: 25% decline over 14 days", "Support ticket pattern analysis"],
    rule_applied: "CS-ESC-PROCEDURE-V2",
    lineage_id: "lin_8893",
    created_at: "2026-07-09T10:00:00Z",
    resolved_at: "2026-07-10T08:00:00Z",
  },
  {
    id: "prop_pii_redaction_004",
    title: "Block PII Flow to Conversational Memory",
    type: "policy_change",
    description: "Enforce PII redaction on all raw credentials flowing into conversational vector spaces.",
    proposed_by: "System Guard",
    status: "executed",
    score: 0.99,
    evidence: ["Security audit finding #SEC-2026-041", "ISO27001 compliance requirement"],
    rule_applied: "SEC-VECTOR-PII-REDACTION",
    lineage_id: "lin_8894",
    created_at: "2026-06-15T08:00:00Z",
    resolved_at: "2026-06-16T12:00:00Z",
  },
];

function handleGovernance(
  method: string,
  subpath: string,
  _request: Request
): NextResponse {
  // GET /governance/proposals
  if (subpath === "proposals" && method === "GET") {
    return NextResponse.json(MOCK_PROPOSALS);
  }

  // POST /governance/proposals
  if (subpath === "proposals" && method === "POST") {
    return NextResponse.json(
      {
        id: "prop_" + Date.now(),
        status: "pending",
        created_at: new Date().toISOString(),
        score: 0.85,
        evidence: [],
      },
      { status: 201 }
    );
  }

  // GET /governance/proposals/:id
  const propMatch = subpath.match(/^proposals\/([^/]+)$/);
  if (propMatch && method === "GET") {
    const id = propMatch[1];
    const prop = MOCK_PROPOSALS.find((p) => p.id === id);
    return NextResponse.json(prop || MOCK_PROPOSALS[0]);
  }

  // POST /governance/approve
  if (subpath === "approve" && method === "POST") {
    return NextResponse.json({
      id: "approval_" + Date.now(),
      proposal_id: "prop_buffer_policy_001",
      action: "approve",
      status: "accepted",
      audit_trail_id: "audit_gov_" + Date.now(),
      timestamp: new Date().toISOString(),
    });
  }

  // POST /governance/reject
  if (subpath === "reject" && method === "POST") {
    return NextResponse.json({
      id: "approval_" + Date.now(),
      proposal_id: "prop_buffer_policy_001",
      action: "reject",
      status: "accepted",
      audit_trail_id: "audit_gov_" + Date.now(),
      timestamp: new Date().toISOString(),
    });
  }

  return NextResponse.json({ error: "Governance route not found" }, { status: 404 });
}

// ─── Execution ───────────────────────────────────────────────────────────────

const MOCK_EXECUTION_PLANS = [
  {
    id: "plan_webhook_buffer_001",
    title: "Deploy Webhook Edge Buffer Expansion",
    status: "staged",
    steps: [
      {
        id: "step_001",
        action: "increase_buffer",
        target: "stage4_webhook_endpoint",
        parameters: { buffer_ms: 500, region: "us-east-1" },
        status: "pending",
      },
      {
        id: "step_002",
        action: "replicate_config",
        target: "regional_d1_cache",
        parameters: { regions: ["us-east-1", "eu-west-1"] },
        status: "pending",
      },
      {
        id: "step_003",
        action: "verify_health",
        target: "monitoring_dashboard",
        parameters: { check_interval: "30s", duration: "5m" },
        status: "pending",
      },
    ],
    proposed_by: "Hermes",
    governance_rule: "ENG-BUFFERING-THRESHOLD-2026",
    approval_token: "approval_token_webhook_buffer_001",
    created_at: "2026-07-10T15:00:00Z",
  },
  {
    id: "plan_acme_billing_002",
    title: "Apply Custom Billing Schema for Acme",
    status: "approved",
    steps: [
      {
        id: "step_004",
        action: "add_field",
        target: "spine_schema",
        parameters: { field: "override_billing_terms_v2", type: "object" },
        status: "pending",
      },
      {
        id: "step_005",
        action: "dual_write",
        target: "spine_records",
        parameters: { entity_ids: ["acc_acme_002"], field_value: { billing_cycle: "custom", terms: "net_30" } },
        status: "pending",
      },
    ],
    proposed_by: "Hermes",
    governance_rule: "FIN-CUSTOM-ARR-APPROVALS",
    approval_token: "approval_token_acme_billing_002",
    created_at: "2026-07-11T08:30:00Z",
  },
  {
    id: "plan_cloudbridge_save_003",
    title: "Execute CloudBridge Save Playbook",
    status: "executing",
    steps: [
      {
        id: "step_006",
        action: "draft_email",
        target: "email_template",
        parameters: { recipient: "cloudbridge_cto", template: "usage-drop-outreach" },
        status: "completed",
        result: { email_id: "email_cb_001" },
      },
      {
        id: "step_007",
        action: "schedule_meeting",
        target: "calendar",
        parameters: { attendees: ["cloudbridge_cto", "nirmal"], duration: "30m", topic: "Usage Review" },
        status: "executing",
      },
      {
        id: "step_008",
        action: "update_entity",
        target: "spine",
        parameters: { entity_id: "acc_cloudbridge_004", field: "save_playbook_status", value: "in_progress" },
        status: "pending",
      },
    ],
    proposed_by: "Twin Engine",
    governance_rule: "CS-ESC-PROCEDURE-V2",
    created_at: "2026-07-10T12:00:00Z",
    executed_at: "2026-07-10T12:05:00Z",
  },
];

function handleExecution(
  method: string,
  subpath: string,
  _request: Request
): NextResponse {
  // GET /execution/plans
  if (subpath === "plans" && method === "GET") {
    return NextResponse.json(MOCK_EXECUTION_PLANS);
  }

  // POST /execution/plans
  if (subpath === "plans" && method === "POST") {
    return NextResponse.json(
      {
        id: "plan_" + Date.now(),
        status: "draft",
        steps: [],
        created_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  }

  // GET /execution/plans/:id
  const planMatch = subpath.match(/^plans\/([^/]+)$/);
  if (planMatch && method === "GET") {
    const id = planMatch[1];
    const plan = MOCK_EXECUTION_PLANS.find((p) => p.id === id);
    return NextResponse.json(plan || MOCK_EXECUTION_PLANS[0]);
  }

  // POST /execution/plans/:id/execute
  if (subpath.match(/^plans\/[^/]+\/execute$/)) {
    return NextResponse.json({
      ...MOCK_EXECUTION_PLANS[0],
      status: "executing",
      executed_at: new Date().toISOString(),
    });
  }

  // POST /execution/plans/:id/cancel
  if (subpath.match(/^plans\/[^/]+\/cancel$/)) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json({ error: "Execution route not found" }, { status: 404 });
}

// ─── Admin ───────────────────────────────────────────────────────────────────

const MOCK_TENANTS = [
  {
    id: "tnt_integratewise_001",
    name: "IntegrateWise",
    slug: "integratewise",
    status: "active",
    plan: "enterprise",
    created_at: "2025-09-01T08:00:00Z",
    updated_at: "2026-07-11T08:00:00Z",
    user_count: 12,
    entity_count: 156,
    storage_bytes: 5368709120,
  },
  {
    id: "tnt_northwind_002",
    name: "Northwind Logistics",
    slug: "northwind",
    status: "active",
    plan: "professional",
    created_at: "2025-11-15T08:00:00Z",
    updated_at: "2026-07-10T14:30:00Z",
    user_count: 45,
    entity_count: 2340,
    storage_bytes: 107374182400,
  },
  {
    id: "tnt_acme_003",
    name: "Acme Corp",
    slug: "acme",
    status: "active",
    plan: "professional",
    created_at: "2026-01-20T10:00:00Z",
    updated_at: "2026-07-11T09:15:00Z",
    user_count: 18,
    entity_count: 890,
    storage_bytes: 21474836480,
  },
  {
    id: "tnt_brightwave_004",
    name: "Brightwave Solutions",
    slug: "brightwave",
    status: "trial",
    plan: "enterprise",
    created_at: "2026-03-10T12:00:00Z",
    updated_at: "2026-07-11T11:00:00Z",
    user_count: 32,
    entity_count: 1200,
    storage_bytes: 42949672960,
  },
];

function handleAdmin(
  method: string,
  subpath: string,
  _request: Request
): NextResponse {
  // GET /admin/tenants
  if (subpath === "tenants" && method === "GET") {
    return NextResponse.json(MOCK_TENANTS);
  }

  // POST /admin/tenants
  if (subpath === "tenants" && method === "POST") {
    return NextResponse.json(
      {
        id: "tnt_" + Date.now(),
        status: "active",
        plan: "professional",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_count: 0,
        entity_count: 0,
        storage_bytes: 0,
      },
      { status: 201 }
    );
  }

  // GET /admin/tenants/:id
  const tenantMatch = subpath.match(/^tenants\/([^/]+)$/);
  if (tenantMatch && method === "GET") {
    const id = tenantMatch[1];
    const tenant = MOCK_TENANTS.find((t) => t.id === id);
    return NextResponse.json(tenant || MOCK_TENANTS[0]);
  }

  // PUT /admin/tenants/:id
  if (tenantMatch && method === "PUT") {
    const id = tenantMatch[1];
    return NextResponse.json({
      ...MOCK_TENANTS[0],
      id,
      updated_at: new Date().toISOString(),
    });
  }

  // GET /admin/config
  if (subpath === "config" && method === "GET") {
    return NextResponse.json({
      features: {
        ai_inference: true,
        webhook_buffering: true,
        dual_write: true,
        governance_gates: true,
        continuity_bundles: true,
        agent_colony: true,
        brainstorm: true,
        context_to_truth: true,
        hitl_approvals: true,
        tenant_isolation: true,
        billing_sync: true,
      },
      limits: {
        max_entities_per_tenant: 10000,
        max_memory_entries: 5000,
        max_integrations: 20,
        ai_executions_per_day: 500,
        webhook_buffer_max_ms: 1000,
      },
      integrations: ["hubspot", "jira", "salesforce", "docusign", "slack", "coda"],
    });
  }

  // POST /admin/config
  if (subpath === "config" && method === "POST") {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json({ error: "Admin route not found" }, { status: 404 });
}
