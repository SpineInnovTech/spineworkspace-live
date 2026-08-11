/**
 * Connected Tool Matrix API
 *
 * Which hosts, tenants, workspaces, agents, and applications are connected to which tools?
 */

import { NextRequest, NextResponse } from "next/server";

// GET /api/v1/connected-tools - Connected Tool Matrix
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";

  const matrix = {
    tenants: ["integratewise-dev", "iw-customer-zero"],
    hosts: [
      { id: "integratewise-web", type: "integratewise-web", name: "IntegrateWise Web" },
      {
        id: "integratewise-platform",
        type: "integratewise-platform",
        name: "IntegrateWise Platform",
      },
      { id: "chatgpt", type: "chatgpt", name: "ChatGPT" },
      { id: "claude", type: "claude", name: "Claude" },
    ],
    tools: [
      { id: "hubspot", name: "HubSpot", category: "crm" },
      { id: "salesforce", name: "Salesforce", category: "crm" },
      { id: "slack", name: "Slack", category: "communication" },
      { id: "github", name: "GitHub", category: "development" },
      { id: "stripe", name: "Stripe", category: "payments" },
    ],
    cells: {
      "integratewise-web": {
        hubspot: "connected",
        salesforce: "connected",
        slack: "connected",
        github: "connected",
        stripe: "connected",
      },
      "integratewise-platform": {
        hubspot: "connected",
        salesforce: "connected",
        slack: "connected",
        github: "connected",
        stripe: "configuration_required",
      },
      chatgpt: {
        hubspot: "shared",
        salesforce: "shared",
        slack: "shared",
        github: "available",
        stripe: "denied",
      },
      claude: {
        hubspot: "shared",
        salesforce: "shared",
        slack: "shared",
        github: "available",
        stripe: "not_requested",
      },
    },
    cell_states: {
      connected: { label: "Connected", color: "green" },
      shared: { label: "Shared", color: "blue" },
      available: { label: "Available", color: "gray" },
      authorized: { label: "Authorized", color: "green" },
      denied: { label: "Denied", color: "red" },
      not_requested: { label: "Not Requested", color: "gray" },
      expired: { label: "Expired", color: "orange" },
      revoked: { label: "Revoked", color: "red" },
      configuration_required: { label: "Config Required", color: "amber" },
      policy_denied: { label: "Policy Denied", color: "red" },
      unavailable: { label: "Unavailable", color: "gray" },
    },
  };

  return NextResponse.json({ matrix, tenant_id: tenantId });
}
