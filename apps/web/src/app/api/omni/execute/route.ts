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

export async function POST(request: Request) {
  try {
    initConnectors();
    
    const body = await request.json();
    const { tool, args, caller } = body;
    
    if (!tool || !caller) {
      return NextResponse.json(
        { error: "Missing required fields: tool, caller" },
        { status: 400 }
      );
    }

    const toolCall = {
      tool,
      args: args || {},
      caller,
      requestId: crypto.randomUUID(),
      timeoutMs: 60000,
      priority: "normal" as const,
    };

    const result = await omniRouter.execute(toolCall);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("[Omni Router API] Error:", error);
    return NextResponse.json(
      { 
        error: "Tool execution failed", 
        details: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}