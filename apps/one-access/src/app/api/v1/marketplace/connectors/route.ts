/**
 * Universal Marketplace API
 *
 * Universal catalog of all installable or consumable resources.
 * Not tied to IntegrateWise's platform UI.
 */

import { NextRequest, NextResponse } from "next/server";

const MOCK_CONNECTORS = [
  {
    id: "hubspot",
    name: "HubSpot",
    type: "crm",
    provider: "hubspot",
    description: "CRM and marketing automation platform",
    capabilities: ["contacts.read", "deals.read", "companies.read", "tickets.read"],
    categories: ["crm", "marketing"],
    status: "available",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    type: "crm",
    provider: "salesforce",
    description: "Enterprise CRM platform",
    capabilities: ["accounts.read", "opportunities.read", "leads.read", "cases.read"],
    categories: ["crm", "sales"],
    status: "available",
  },
  {
    id: "slack",
    name: "Slack",
    type: "communication",
    provider: "slack",
    description: "Team communication platform",
    capabilities: ["messages.read", "channels.read", "users.read", "files.read"],
    categories: ["communication", "collaboration"],
    status: "available",
  },
  {
    id: "github",
    name: "GitHub",
    type: "development",
    provider: "github",
    description: "Code hosting and collaboration platform",
    capabilities: ["repos.read", "issues.read", "pulls.read", "actions.read"],
    categories: ["development", "devops"],
    status: "available",
  },
  {
    id: "stripe",
    name: "Stripe",
    type: "payments",
    provider: "stripe",
    description: "Payment processing platform",
    capabilities: ["customers.read", "payments.read", "subscriptions.read", "invoices.read"],
    categories: ["payments", "finance"],
    status: "available",
  },
];

// GET /api/v1/marketplace/connectors - List all connectors
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const status = searchParams.get("status");

  let connectors = MOCK_CONNECTORS;

  if (category) {
    connectors = connectors.filter((c) => c.categories.includes(category));
  }
  if (type) {
    connectors = connectors.filter((c) => c.type === type);
  }
  if (status) {
    connectors = connectors.filter((c) => c.status === status);
  }

  return NextResponse.json({
    connectors,
    total: connectors.length,
    categories: [...new Set(MOCK_CONNECTORS.flatMap((c) => c.categories))],
    types: [...new Set(MOCK_CONNECTORS.map((c) => c.type))],
  });
}
