import { NextResponse } from "next/server";
import { omniRouter } from "@integratewise/omni-router";
import { createSalesforceConnector, createGitHubConnector, createSlackConnector, registerBuiltinConnectors } from "@integratewise/omni-router";

export const dynamic = "force-dynamic";

// Initialize built-in connectors
let initialized = false;
function initConnectors() {
  if (initialized) return;
  registerBuiltinConnectors(omniRouter);
  initialized = true;
}

export async function GET() {
  try {
    initConnectors();
    
    const connectors = omniRouter.listConnectors();
    
    return NextResponse.json({
      connectors: connectors.map(c => ({
        id: c.id,
        name: c.name,
        provider: c.provider,
        tools: c.tools,
        healthy: c.healthy,
      })),
    });
  } catch (error) {
    console.error("[Omni Router API] Error listing connectors:", error);
    return NextResponse.json(
      { error: "Failed to list connectors" },
      { status: 500 }
    );
  }
}