/**
 * Universal Capability Matrix API
 *
 * Capability × dimension (hosts | roles | agents) effective-access matrix.
 * GET /api/v1/capabilities/matrix?dimension=hosts
 */

import { NextRequest, NextResponse } from "next/server";

const MATRIX = {
  hosts: {
    rows: [
      "crm.contacts.read",
      "crm.deals.read",
      "crm.deals.update",
      "messaging.channels.read",
      "messaging.messages.send",
    ],
    columns: ["integratewise-web", "integratewise-platform", "chatgpt", "claude"],
    cells: {
      "crm.contacts.read": {
        "integratewise-web": "authorized",
        "integratewise-platform": "authorized",
        chatgpt: "authorized",
        claude: "available",
      },
      "crm.deals.read": {
        "integratewise-web": "authorized",
        "integratewise-platform": "authorized",
        chatgpt: "authorized",
        claude: "available",
      },
      "crm.deals.update": {
        "integratewise-web": "approved",
        "integratewise-platform": "pending",
        chatgpt: "denied",
        claude: "denied",
      },
      "messaging.channels.read": {
        "integratewise-web": "authorized",
        "integratewise-platform": "authorized",
        chatgpt: "authorized",
        claude: "authorized",
      },
      "messaging.messages.send": {
        "integratewise-web": "approved",
        "integratewise-platform": "pending",
        chatgpt: "denied",
        claude: "denied",
      },
    },
  },
  roles: {
    rows: [
      "crm.contacts.read",
      "crm.deals.read",
      "crm.deals.update",
      "messaging.channels.read",
      "messaging.messages.send",
    ],
    columns: ["admin", "sales", "support", "engineering"],
    cells: {
      "crm.contacts.read": { admin: "full", sales: "full", support: "read", engineering: "read" },
      "crm.deals.read": { admin: "full", sales: "full", support: "read", engineering: "none" },
      "crm.deals.update": { admin: "full", sales: "write", support: "none", engineering: "none" },
      "messaging.channels.read": {
        admin: "full",
        sales: "read",
        support: "read",
        engineering: "read",
      },
      "messaging.messages.send": {
        admin: "full",
        sales: "write",
        support: "write",
        engineering: "none",
      },
    },
  },
  agents: {
    rows: [
      "crm.contacts.read",
      "crm.deals.read",
      "crm.deals.update",
      "messaging.channels.read",
      "messaging.messages.send",
    ],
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const dimension = searchParams.get("dimension") || "hosts";

  if (!(dimension in MATRIX)) {
    return NextResponse.json({ error: "Unknown matrix dimension" }, { status: 400 });
  }

  return NextResponse.json({
    matrix: MATRIX[dimension as keyof typeof MATRIX],
    dimension,
  });
}
