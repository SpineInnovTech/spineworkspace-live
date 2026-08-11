/**
 * Universal Spine API
 *
 * Universal semantic model with business context, KPIs, knowledge, and capability bindings.
 */

import { NextRequest, NextResponse } from "next/server";

// Development tenant schema (business context-driven)
const DEV_SCHEMA = {
  tenant_id: "integratewise-dev",
  version: "1.0.0",
  business_context: {
    domain: "saas",
    entity_types: ["account", "contact", "deal", "project", "task", "ticket"],
    kpis: ["revenue", "churn_rate", "nps_score", "ticket_resolution_time"],
    fields: [
      {
        name: "revenue",
        type: "number",
        description: "Revenue amount",
        required: false,
        unit: "USD",
      },
      {
        name: "churn_rate",
        type: "number",
        description: "Customer churn rate",
        required: false,
        unit: "percentage",
      },
      {
        name: "nps_score",
        type: "number",
        description: "Net Promoter Score",
        required: false,
        unit: "score",
      },
      {
        name: "ticket_resolution_time",
        type: "number",
        description: "Average ticket resolution time",
        required: false,
        unit: "hours",
      },
    ],
  },
  mcp_tools: [
    {
      name: "get_my_continuity",
      category: "entity",
      business_context_required: [],
      business_context_returns: ["account", "contact", "deal", "project", "task"],
    },
    {
      name: "search_knowledge",
      category: "memory",
      business_context_required: ["domain", "entity_types"],
      business_context_returns: ["knowledge", "documents"],
    },
    {
      name: "propose_action",
      category: "workflow",
      business_context_required: ["domain", "kpis"],
      business_context_returns: ["proposal", "approval"],
    },
    {
      name: "signal_list",
      category: "entity",
      business_context_required: ["entity_types", "kpis"],
      business_context_returns: ["signals"],
    },
  ],
  connector_types: [
    {
      type: "hubspot",
      name: "HubSpot",
      business_context_provides: ["account", "contact", "deal", "ticket"],
      business_context_consumes: ["account", "contact", "deal"],
    },
    {
      type: "salesforce",
      name: "Salesforce",
      business_context_provides: ["account", "contact", "opportunity", "case"],
      business_context_consumes: ["account", "contact", "opportunity"],
    },
    {
      type: "slack",
      name: "Slack",
      business_context_provides: ["message", "channel", "user"],
      business_context_consumes: ["message", "channel"],
    },
  ],
  agent_types: [
    {
      type: "triage",
      name: "Triage Agent",
      business_context_operates_on: ["signals", "intents", "priorities"],
      business_context_modifies: ["priorities", "assignments"],
    },
    {
      type: "twin",
      name: "Twin Agent",
      business_context_operates_on: ["context", "memory", "relationships"],
      business_context_modifies: ["context", "proposals"],
    },
    {
      type: "co-worker",
      name: "Co-Worker Agent",
      business_context_operates_on: ["tasks", "actions", "executions"],
      business_context_modifies: ["tasks", "actions", "executions"],
    },
  ],
};

// GET /api/v1/spine - Spine endpoints
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";
  const type = searchParams.get("type") || "schema";

  switch (type) {
    case "schema":
      return NextResponse.json({ schema: DEV_SCHEMA });

    case "business-context":
      return NextResponse.json({
        business_context: DEV_SCHEMA.business_context,
        tenant_id: tenantId,
      });

    case "kpis":
      return NextResponse.json({
        kpis: DEV_SCHEMA.business_context.kpis,
        tenant_id: tenantId,
      });

    case "capability-bindings":
      return NextResponse.json({
        capability_bindings: DEV_SCHEMA.mcp_tools.map((t) => ({
          tool: t.name,
          category: t.category,
          business_context_required: t.business_context_required,
          business_context_returns: t.business_context_returns,
        })),
        tenant_id: tenantId,
      });

    case "connectors":
      return NextResponse.json({
        connectors: DEV_SCHEMA.connector_types,
        tenant_id: tenantId,
      });

    case "agents":
      return NextResponse.json({
        agents: DEV_SCHEMA.agent_types,
        tenant_id: tenantId,
      });

    default:
      return NextResponse.json({ error: "Unknown type" }, { status: 400 });
  }
}
