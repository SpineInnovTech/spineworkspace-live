#!/usr/bin/env node
/**
 * Register Spine tools in the dev MCP pool.
 *
 * Usage:
 *   MCP_POOL_URL=https://mcp-dev.spineworkspace.internal \
 *   MCP_POOL_TOKEN=<dev-token> \
 *   node services/mcp-pool/scripts/register-dev-tools.mjs
 *
 * Or with the local wrangler dev server:
 *   MCP_POOL_URL=http://127.0.0.1:8788 \
 *   node services/mcp-pool/scripts/register-dev-tools.mjs
 */

const url = process.env.MCP_POOL_URL || "http://127.0.0.1:8788";
const token = process.env.MCP_POOL_TOKEN || "";

if (!url) {
  console.error("Missing MCP_POOL_URL");
  process.exit(1);
}

const headers = { "Content-Type": "application/json" };
if (token) headers["Authorization"] = `Bearer ${token}`;

const manifests = [
  {
    id: "spine-native-toolkit",
    name: "Spine Native Toolkit",
    version: "1.0.0",
    description:
      "Low-level Spine entity, signal, proposal, and semantic search tools for platform debugging and integration tests.",
    visibility: "internal",
    capabilities: [
      {
        name: "spine.entity.get",
        version: "1.0.0",
        description: "Fetch a single canonical Spine entity by type and ID.",
        machineClient: true,
      },
      {
        name: "spine.entity.list",
        version: "1.0.0",
        description: "List canonical Spine entities of a given type with filters.",
        machineClient: true,
      },
      {
        name: "spine.entity.search",
        version: "1.0.0",
        description: "Full-text search across canonical Spine entities.",
        machineClient: true,
      },
      {
        name: "signal.list",
        version: "1.0.0",
        description: "List relevant signals for an entity or workspace.",
        machineClient: true,
      },
      {
        name: "proposal.list",
        version: "1.0.0",
        description: "List pending proposals queued for governance approval.",
        machineClient: true,
      },
      {
        name: "proposal.approve",
        version: "1.0.0",
        description: "Approve a governed proposal. Requires explicit approval authority.",
        machineClient: true,
      },
      {
        name: "proposal.reject",
        version: "1.0.0",
        description: "Reject a governed proposal. Requires explicit approval authority.",
        machineClient: true,
      },
      {
        name: "search.semantic",
        version: "1.0.0",
        description: "Semantic search across governed knowledge and memory.",
        machineClient: true,
      },
    ],
  },
  {
    id: "continuity-bridge",
    name: "IW Spine Network Continuity Bridge",
    version: "1.0.0",
    description:
      "Semantic continuity, context, Twin, and governed action tools for AI clients and internal agents.",
    visibility: "internal",
    capabilities: [
      {
        name: "get_my_continuity",
        version: "1.0.0",
        description: "Get governed continuity relevant to the authenticated actor.",
        machineClient: true,
      },
      {
        name: "get_active_context",
        version: "1.0.0",
        description: "Get the authenticated actor's latest active work context.",
        machineClient: true,
      },
      {
        name: "get_context",
        version: "1.0.0",
        description: "Get an authorized canonical context by entity reference.",
        machineClient: true,
      },
      {
        name: "get_changes",
        version: "1.0.0",
        description: "Get material changes related to the active or referenced work context.",
        machineClient: true,
      },
      {
        name: "get_related",
        version: "1.0.0",
        description: "Get authorized relationships for a referenced canonical context.",
        machineClient: true,
      },
      {
        name: "get_history",
        version: "1.0.0",
        description: "Get governed continuity history for the active work context.",
        machineClient: true,
      },
      {
        name: "get_commitments",
        version: "1.0.0",
        description: "Get open commitments in the authenticated actor's permitted continuity.",
        machineClient: true,
      },
      {
        name: "get_decisions",
        version: "1.0.0",
        description:
          "Get relevant prior decisions in the authenticated actor's permitted continuity.",
        machineClient: true,
      },
      {
        name: "get_permitted_memory",
        version: "1.0.0",
        description:
          "Get permitted memory only; staging and private reasoning never cross this boundary.",
        machineClient: true,
      },
      {
        name: "get_relevant_knowledge",
        version: "1.0.0",
        description: "Retrieve relevant governed knowledge for a question or active work context.",
        machineClient: true,
      },
      {
        name: "ask_twin",
        version: "1.0.0",
        description: "Open an explicit, context-inheriting Twin inquiry.",
        machineClient: true,
      },
      {
        name: "assign_twin",
        version: "1.0.0",
        description:
          "Request a reviewable preparation artifact; Twin never executes the assignment directly.",
        machineClient: true,
      },
      {
        name: "get_prepared_work",
        version: "1.0.0",
        description: "List reviewable prepared work available to the authenticated actor.",
        machineClient: true,
      },
      {
        name: "get_available_actions",
        version: "1.0.0",
        description: "List currently addressable, governed actions for the active context.",
        machineClient: true,
      },
      {
        name: "prepare_action",
        version: "1.0.0",
        description: "Prepare a proposed action for governance; it does not perform the action.",
        machineClient: true,
      },
      {
        name: "get_action_plan",
        version: "1.0.0",
        description: "Get an immutable, reviewable plan or proposal by reference.",
        machineClient: true,
      },
      {
        name: "approve_action",
        version: "1.0.0",
        description:
          "Approve a governed action plan when the authenticated actor has approval authority.",
        machineClient: true,
      },
      {
        name: "store_in_spine",
        version: "1.0.0",
        description:
          "Submit an observation, decision, commitment, or learning to governed Spine promotion.",
        machineClient: true,
      },
      {
        name: "project_context",
        version: "1.0.0",
        description: "Project context into a target work surface or workbench.",
        machineClient: true,
      },
      {
        name: "relay_state",
        version: "1.0.0",
        description: "Relay durable state or handoff envelope between agents.",
        machineClient: true,
      },
      {
        name: "handoff_agent",
        version: "1.0.0",
        description: "Coordinate a controlled handoff between agents.",
        machineClient: true,
      },
      {
        name: "delegate_action",
        version: "1.0.0",
        description: "Delegate a governed action to a specific agent or runtime.",
        machineClient: true,
      },
    ],
  },
  {
    id: "knowledge-write-toolkit",
    name: "Knowledge Write Toolkit",
    version: "1.0.0",
    description: "Actual MCP knowledge-write tool IDs for the dev profile.",
    visibility: "internal",
    capabilities: [
      {
        name: "kb.write_session_summary",
        version: "1.0.0",
        description: "Write a session summary to the knowledge base.",
        machineClient: true,
      },
      {
        name: "kb.write_article",
        version: "1.0.0",
        description: "Write a canonical article to the knowledge base.",
        machineClient: true,
      },
    ],
  },
];

async function register(manifest) {
  const res = await fetch(`${url}/register`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      manifest,
      binding: "SPINE",
      allowedTenants: [],
      allowedUsers: [],
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.success) {
    throw new Error(
      `Failed to register ${manifest.id}: ${res.status} ${body.error || JSON.stringify(body)}`
    );
  }
  return body;
}

async function unregister(serviceId) {
  const res = await fetch(`${url}/unregister`, {
    method: "POST",
    headers,
    body: JSON.stringify({ serviceId }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.success) {
    throw new Error(
      `Failed to unregister ${serviceId}: ${res.status} ${body.error || JSON.stringify(body)}`
    );
  }
  return body;
}

async function main() {
  console.log(`Registering ${manifests.length} service manifests to ${url}...`);

  for (const manifest of manifests) {
    const result = await register(manifest);
    console.log(`✅ Registered ${manifest.id} (${manifest.capabilities.length} capabilities)`);
  }

  try {
    await unregister("dev-kb-write");
    console.log("✅ Unregistered dev-kb-write");
  } catch (err) {
    console.log(`⚠️ Could not unregister dev-kb-write: ${err.message}`);
  }

  console.log("\nDone. Verify with:");
  console.log(`  curl ${url}/capabilities ${token ? "-H 'Authorization: Bearer <token>'" : ""}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
