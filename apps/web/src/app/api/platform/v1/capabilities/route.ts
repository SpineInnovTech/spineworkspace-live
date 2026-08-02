/**
 * GET /api/platform/v1/capabilities — List platform capabilities
 * POST /api/platform/v1/capabilities — Register a capability
 */

import { NextRequest, NextResponse } from "next/server";

// In-memory capability store (will be D1-backed in production)
const capabilities: Array<Record<string, unknown>> = [
  {
    id: "crm.account.read",
    name: "CRM Account Read",
    description: "Read CRM account entities",
    subjectTypes: ["account", "contact"],
    operation: "read",
    providers: [
      { id: "hubspot", name: "HubSpot", type: "connector", status: "active" },
      { id: "salesforce", name: "Salesforce", type: "connector", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: true, mcp: true, agent: true, automation: true, sdk: true, api: true },
    permissions: ["crm.read"],
    requiredScopes: ["crm.account.read"],
    governance: { risk: "low", auditRequired: false },
    spine: { entityType: "Account", reconciliationMode: "bidirectional" },
  },
  {
    id: "crm.account.update",
    name: "CRM Account Update",
    description: "Update CRM account entities",
    subjectTypes: ["account"],
    operation: "update",
    providers: [
      { id: "hubspot", name: "HubSpot", type: "connector", status: "active" },
      { id: "salesforce", name: "Salesforce", type: "connector", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: false, mcp: true, agent: true, automation: false, sdk: true, api: true },
    permissions: ["crm.write"],
    requiredScopes: ["crm.account.write"],
    governance: { risk: "medium", approvalRequired: true, auditRequired: true },
    spine: { entityType: "Account", reconciliationMode: "bidirectional" },
  },
  {
    id: "email.message.send",
    name: "Email Send",
    description: "Send email messages",
    subjectTypes: ["message"],
    operation: "create",
    providers: [
      { id: "gmail", name: "Gmail", type: "connector", status: "active" },
      { id: "outlook", name: "Outlook", type: "connector", status: "active" },
    ],
    channels: { web: true, platform: true, plugin: true, mcp: true, agent: true, automation: true, sdk: true, api: true },
    permissions: ["email.send"],
    requiredScopes: ["email.message.send"],
    governance: { risk: "medium", approvalRequired: true, auditRequired: true },
    spine: { entityType: "Message", reconciliationMode: "none" },
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const channel = searchParams.get("channel");
    const provider = searchParams.get("provider");

    let filtered = capabilities;

    if (channel) {
      filtered = filtered.filter((c) => (c.channels as Record<string, boolean>)?.[channel]);
    }
    if (provider) {
      filtered = filtered.filter((c) =>
        (c.providers as Array<{ id: string }>)?.some((p) => p.id === provider)
      );
    }

    return NextResponse.json({ capabilities: filtered });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const capability = {
      id: body.id || `custom.${Date.now()}`,
      ...body,
      providers: body.providers || [],
      channels: body.channels || { web: true, platform: true, plugin: false, mcp: false, agent: false, automation: false, sdk: false, api: false },
      governance: body.governance || { risk: "low", auditRequired: false },
      spine: body.spine || {},
    };
    capabilities.push(capability);
    return NextResponse.json({ capability }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
