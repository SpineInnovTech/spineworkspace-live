/**
 * ChatGPT Plugin Manifest
 * GET /.well-known/ai-plugin.json
 *
 * Required for ChatGPT plugin directory registration.
 * Also used by other OpenAI-compatible plugin clients.
 */
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const host = request.headers.get("host") || "spineworkspace.com";
  const protocol = host.includes("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  return NextResponse.json(
    {
      schema_version: "v1",
      name_for_human: "SpineWorkspace",
      name_for_model: "spineworkspace",
      description_for_human:
        "Query your business data — deals, accounts, tasks, meetings — from all your connected apps in one place. One connection. All Spine verbs.",
      description_for_model:
        "SpineWorkspace MCP Pool gives you Spine-native access to a tenant's canonical business data. Use spine.query to retrieve entities (accounts, deals, contacts, tasks, meetings), spine.search for semantic search, entity.get for full record detail, memory.read for working context, memory.propose to queue a governed write (no direct writes — all go through HITL triage), inbox.list for pending approvals, connectors.status to see which source systems are connected, and twin.ask to get grounded answers from the SpineWorkspace Twin. All data is de-duplicated and governed regardless of source system.",
      auth: {
        type: "user_http",
        authorization_type: "bearer",
      },
      api: {
        type: "openapi",
        url: `${baseUrl}/api/mcp/openapi.json`,
      },
      logo_url: `${baseUrl}/logo.png`,
      contact_email: "platform@spineworkspace.com",
      legal_info_url: `${baseUrl}/legal/terms`,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
