/**
 * Universal Capabilities API
 *
 * Universal effective-access view.
 */

import { NextRequest, NextResponse } from "next/server";

const MOCK_CAPABILITIES = [
  {
    id: "crm.contacts.read",
    name: "Read Contacts",
    provider: "hubspot",
    category: "crm",
    input_schema: { contact_id: "string" },
    output_schema: { contacts: "array" },
    reads: ["contacts"],
    writes: [],
    risk_level: "low",
    approval_required: false,
  },
  {
    id: "crm.deals.read",
    name: "Read Deals",
    provider: "hubspot",
    category: "crm",
    input_schema: { deal_id: "string" },
    output_schema: { deals: "array" },
    reads: ["deals"],
    writes: [],
    risk_level: "low",
    approval_required: false,
  },
  {
    id: "crm.deals.update",
    name: "Update Deals",
    provider: "hubspot",
    category: "crm",
    input_schema: { deal_id: "string", properties: "object" },
    output_schema: { deal: "object" },
    reads: ["deals"],
    writes: ["deals"],
    risk_level: "medium",
    approval_required: true,
  },
  {
    id: "messaging.channels.read",
    name: "Read Channels",
    provider: "slack",
    category: "communication",
    input_schema: { channel_id: "string" },
    output_schema: { channels: "array" },
    reads: ["channels"],
    writes: [],
    risk_level: "low",
    approval_required: false,
  },
  {
    id: "messaging.messages.send",
    name: "Send Message",
    provider: "slack",
    category: "communication",
    input_schema: { channel_id: "string", text: "string" },
    output_schema: { message: "object" },
    reads: [],
    writes: ["messages"],
    risk_level: "high",
    approval_required: true,
  },
];

// GET /api/v1/capabilities - List effective capabilities
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";
  const hostId = searchParams.get("host_id");
  const role = searchParams.get("role");
  const agentId = searchParams.get("agent_id");

  // In production: filter by tenant, host, role, agent policies
  let capabilities = MOCK_CAPABILITIES;

  return NextResponse.json({
    capabilities,
    filters: { tenant_id: tenantId, host_id: hostId, role, agent_id: agentId },
  });
}

// GET /api/v1/capabilities/matrix - Capability Matrix
export async function GET_MATRIX(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dimension = searchParams.get("dimension") || "hosts";

  const matrix = {
    hosts: {
      rows: ["crm.contacts.read", "crm.deals.read", "crm.deals.update", "messaging.channels.read", "messaging.messages.send"],
      columns: ["integratewise-web", "integratewise-platform", "chatgpt", "claude"],
      cells: {
        "crm.contacts.read": { "integratewise-web": "authorized", "integratewise-platform": "authorized", "chatgpt": "authorized", "claude": "available" },
        "crm.deals.read": { "integratewise-web": "authorized", "integratewise-platform": "authorized", "chatgpt": "authorized", "claude": "available" },
        "crm.deals.update": { "integratewise-web": "approved", "integratewise-platform": "pending", "chatgpt": "denied", "claude": "denied" },
        "messaging.channels.read": { "integratewise-web": "authorized", "integratewise-platform": "authorized", "chatgpt": "authorized", "claude": "authorized" },
        "messaging.messages.send": { "integratewise-web": "approved", "integratewise-platform": "pending", "chatgpt": "denied", "claude": "denied" },
      },
    },
    roles: {
      rows: ["crm.contacts.read", "crm.deals.read", "crm.deals.update", "messaging.channels.read", "messaging.messages.send"],
      columns: ["admin", "sales", "support", "engineering"],
      cells: {
        "crm.contacts.read": { admin: "full", sales: "full", support: "read", engineering: "read" },
        "crm.deals.read": { admin: "full", sales: "full", support: "read", engineering: "none" },
        "crm.deals.update": { admin: "full", sales: "write", support: "none", engineering: "none" },
        "messaging.channels.read": { admin: "full", sales: "read", support: "read", engineering: "read" },
        "messaging.messages.send": { admin: "full", sales: "write", support: "write", engineering: "none" },
      },
    },
    agents: {
      rows: ["crm.contacts.read", "crm.deals.read", "crm.deals.update", "messaging.channels.read", "messaging.messages.send"],
      columns: ["triage", "twin", "co-worker"],
      cells: {
        "crm.contacts.read": { triage: "read", twin: "read", "co-worker": "read" },
        "crm.deals.read": { triage: "read", twin: "read", "co-worker": "read" },
        "crm.deals.update": { triage: "none", twin: "propose", "co-worker": "execute" },
        "messaging.channels.read": { triage: "read", twin: "read", "co-worker": "read" },
        "messaging.messages.send": { triage: "none", twin: "propose", "co-worker": "execute" },
      },
    },
  };

  return NextResponse.json({ matrix: matrix[dimension as keyof typeof matrix] });
}