import assert from "node:assert/strict";
import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

for (const [name, manifest] of [
  ["Agents", "services/iw-agent-runtime/node_modules/agents/package.json"],
  ["shadcn", "apps/marketing/node_modules/shadcn/package.json"],
]) {
  test(`${name} resolves the patched SDK and accepts its migrated Zod4 schemas`, async (t) => {
    const consumer = createRequire(realpathSync(resolve(root, manifest)));
    const load = (module) => import(pathToFileURL(consumer.resolve(module)).href);
    const [{ McpServer }, { Client }, { InMemoryTransport }] = await Promise.all([
      load("@modelcontextprotocol/sdk/server/mcp.js"),
      load("@modelcontextprotocol/sdk/client/index.js"),
      load("@modelcontextprotocol/sdk/inMemory.js"),
    ]);
    const sdkRoot = resolve(
      dirname(consumer.resolve("@modelcontextprotocol/sdk/server/mcp.js")),
      "../../.."
    );
    assert.equal(
      JSON.parse(readFileSync(resolve(sdkRoot, "package.json"), "utf8")).version,
      "1.32.2"
    );
    const { z } = consumer("zod");
    assert.equal(typeof z.ipv4, "function", "Consumer must resolve the Zod4 API");
    let executions = 0;
    const forbiddenFetch = t.mock.method(globalThis, "fetch", async () => {
      throw new Error("This compatibility fixture must not contact a network service");
    });
    const server = new McpServer(
      { name: "dependency-fixture", version: "1" },
      { maxToolInputElements: 8 }
    );
    server.registerTool(
      "count",
      { inputSchema: { values: z.array(z.string()) } },
      async ({ values }) => {
        executions++;
        return { content: [{ type: "text", text: String(values.length) }] };
      }
    );
    const client = new Client({ name: "dependency-test", version: "1" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    try {
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      const normal = await client.callTool({ name: "count", arguments: { values: ["fixture"] } });
      assert.equal(normal.isError, undefined);
      assert.equal(normal.content[0].text, "1");
      const denied = await client.callTool({
        name: "count",
        arguments: { values: Array(12).fill("fixture") },
      });
      assert.equal(denied.isError, true);
      assert.match(denied.content[0].text, /limit|elements/i);
      assert.equal(executions, 1);
      const resumed = await client.callTool({
        name: "count",
        arguments: { values: ["after-denial"] },
      });
      assert.equal(resumed.isError, undefined);
      assert.equal(executions, 2);
      assert.equal(forbiddenFetch.mock.callCount(), 0);
    } finally {
      await Promise.allSettled([client.close(), server.close()]);
    }
  });
}
