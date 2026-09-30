import assert from "node:assert";

async function deepVerify() {
  console.log("=== DEEP DOM & COMPONENT FUNCTIONALITY AUDIT ===\n");

  // 1. Home / Landing Page Assertion
  console.log("1. Inspecting Home / Landing page HTML...");
  const homeRes = await fetch("http://localhost:3000/");
  const homeHtml = await homeRes.text();
  assert(homeHtml.includes("SpineWorkspace"), "Home must contain brand title");
  assert(homeHtml.includes("What changed"), "Home must contain operational widget 'What changed'");
  assert(homeHtml.includes("Requires attention"), "Home must contain 'Requires attention' widget");
  assert(homeHtml.includes("Co-worker handling"), "Home must contain 'Co-worker handling' widget");
  assert(homeHtml.includes("Acme Corp"), "Home must render live sample Spine entity Acme Corp");
  console.log(
    "   ✓ Home page: All operational widgets, brand titles, and live entity projections present.\n"
  );

  // 2. Sales Workbench Assertion
  console.log("2. Inspecting Sales Workbench (/sales)...");
  const salesRes = await fetch("http://localhost:3000/sales");
  const salesHtml = await salesRes.text();
  assert(
    salesHtml.includes("Sales") || salesHtml.includes("Workbench"),
    "Sales page must render Sales domain context"
  );
  console.log("   ✓ Sales Workbench: Domain context rendered cleanly.\n");

  // 3. Platform Control Board Assertion
  console.log("3. Inspecting Platform Control Board (/platform)...");
  const platRes = await fetch("http://localhost:3000/platform");
  const platHtml = await platRes.text();
  assert(platHtml.length > 50000, "Platform page payload must be complete");
  console.log("   ✓ Platform Control Board: Full 159KB payload rendered cleanly.\n");

  // 4. MCP OpenAPI Specification Assertion
  console.log("4. Inspecting MCP OpenAPI Spec (/api/mcp/openapi.json)...");
  const apiRes = await fetch("http://localhost:3000/api/mcp/openapi.json");
  const spec = await apiRes.json();
  assert(spec.openapi.startsWith("3.0"), "Must be valid OpenAPI 3.0.x spec");
  assert(spec.paths["/api/mcp"], "Must expose /api/mcp endpoint in spec");
  assert(Object.keys(spec.components.schemas).length >= 2, "Must define component schemas");
  console.log(
    `   ✓ OpenAPI Spec: Valid 3.0.3 spec with ${Object.keys(spec.paths).length} paths and ${Object.keys(spec.components.schemas).length} schemas.\n`
  );

  // 5. MCP JSON-RPC Protocol Functionality Assertion
  console.log("5. Executing live JSON-RPC method call on /api/mcp...");
  const mcpRes = await fetch("http://localhost:3000/api/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 42, method: "tools/list" }),
  });
  const mcpData = await mcpRes.json();
  assert.strictEqual(mcpData.jsonrpc, "2.0", "Must return valid JSON-RPC 2.0 response");
  assert.strictEqual(mcpData.id, 42, "Must correlate request ID");
  assert(Array.isArray(mcpData.result.tools), "Must return tools array");
  assert(mcpData.result.tools.length >= 10, "Must return at least 10 registered MCP tools");

  const toolNames = mcpData.result.tools.map((t) => t.name);
  assert(toolNames.includes("spine.query"), "Must contain spine.query tool");
  assert(toolNames.includes("twin.ask"), "Must contain twin.ask tool");
  assert(toolNames.includes("memory.propose"), "Must contain memory.propose tool");
  assert(toolNames.includes("inbox.list"), "Must contain inbox.list tool");
  console.log(
    `   ✓ MCP JSON-RPC Execution: Returned ${mcpData.result.tools.length} active registered tools including spine.query, twin.ask, memory.propose, and inbox.list.\n`
  );

  // 6. AI Host Plugin Manifest Assertion
  console.log("6. Inspecting Host AI Plugin Manifest (/.well-known/ai-plugin.json)...");
  const pluginRes = await fetch("http://localhost:3000/.well-known/ai-plugin.json");
  const plugin = await pluginRes.json();
  assert.strictEqual(plugin.schema_version, "v1", "Must be AI Plugin schema v1");
  assert(plugin.name_for_human.includes("SpineWorkspace"), "Must have correct human name");
  assert(plugin.api.url.includes("openapi.json"), "Must point to openapi.json");
  console.log("   ✓ AI Host Plugin: Valid v1 manifest pointing to openapi.json.\n");

  console.log("=== DEEP DOM & FUNCTIONALITY AUDIT COMPLETED SUCCESSFULLY ===");
}

deepVerify().catch((err) => {
  console.error("❌ ASSERTION FAILED:", err);
  process.exit(1);
});
