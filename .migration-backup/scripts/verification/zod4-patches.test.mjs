import assert from "node:assert/strict";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../../", import.meta.url));
function dependency(importer, names) {
  let directory = resolve(root, importer), require;
  for (const name of names) {
    require = createRequire(join(directory, "package.json"));
    const path = require.resolve.paths(name).find(path => existsSync(join(path, name, "package.json")));
    assert.ok(path, `Missing ${name} under ${importer}`);
    directory = realpathSync(join(path, name));
  }
  return { load: (suffix = "") => require(names.at(-1) + suffix), package: JSON.parse(readFileSync(join(directory, "package.json"), "utf8")) };
}

for (const [label, importer, chain] of [
  ["Store", "services/store", ["zod"]],
  ["Workflow", "services/workflow", ["zod"]],
  ["Neon Auth", "apps/web", ["@neondatabase/auth", "zod"]],
  ["Neon Auth UI", "apps/web", ["@neondatabase/auth", "@neondatabase/auth-ui", "zod"]],
  ["Auth form peer", "apps/web", ["@neondatabase/auth", "@neondatabase/auth-ui", "@daveyplate/better-auth-ui", "zod"]],
  ["Coda SDK", "packages/coda-pack", ["@codahq/packs-sdk", "zod"]],
  ["Vercel CLI config", "apps/web", ["@vercel/oidc", "@vercel/cli-config", "zod"]],
]) test(`${label} resolves patched Zod4 and rejects oversized collections before child validation`, () => {
  const item = dependency(importer, chain);
  assert.equal(item.package.version, "4.6.7");
  const { z } = item.load();
  let visited = 0;
  const value = z.string().refine(() => { visited++; return false; });
  for (const [schema, input] of [
    [z.array(value).max(2), Array(1000).fill("fixture")],
    [z.set(value).max(2), new Set(Array.from({ length: 1000 }, (_, i) => String(i)))],
    [z.map(z.string(), value).max(2), new Map(Array.from({ length: 1000 }, (_, i) => [String(i), "fixture"]))],
  ]) {
    const parsed = schema.safeParse(input);
    assert.equal(parsed.success, false);
    assert.equal(visited, 0);
    assert.equal(parsed.error.issues.length, 1);
    assert.equal(parsed.error.issues[0].code, "too_big");
  }
  const normal = z.object({ name: z.string().trim().min(1), count: z.number().int().default(1),
    labels: z.record(z.string(), z.string()).optional() }).strict();
  assert.deepEqual(normal.parse({ name: " Fixture ", labels: { source: "local" } }),
    { name: "Fixture", count: 1, labels: { source: "local" } });
  assert.equal(normal.safeParse({ name: "Fixture", unknown: true }).success, false);
});

test("Auth UI's actual form resolver retains transformed values and field errors with its Zod4 peer", async () => {
  const parent = ["@neondatabase/auth", "@neondatabase/auth-ui"];
  const { z } = dependency("apps/web", [...parent, "zod"]).load();
  const { zodResolver } = dependency("apps/web", [...parent, "@hookform/resolvers"]).load("/zod");
  const resolver = zodResolver(z.object({ email: z.email(), name: z.string().trim().min(1) }));
  const options = { criteriaMode: "firstError", fields: {}, shouldUseNativeValidation: false };
  const good = await resolver({ email: "fixture@example.test", name: " Fixture " }, {}, options);
  assert.deepEqual(good, { values: { email: "fixture@example.test", name: "Fixture" }, errors: {} });
  const bad = await resolver({ email: "invalid", name: "" }, {}, options);
  assert.deepEqual(bad.values, {});
  assert.ok(bad.errors.email.message);
  assert.ok(bad.errors.name.message);
});

test("Coda SDK retains object-schema construction under its patched dependency", () => {
  const sdk = dependency("packages/coda-pack", ["@codahq/packs-sdk"]).load();
  const schema = sdk.makeObjectSchema({ type: sdk.ValueType.Object, idProperty: "id", displayProperty: "name",
    properties: { id: { type: sdk.ValueType.String, required: true }, name: { type: sdk.ValueType.String } } });
  assert.equal(schema.idProperty, "id");
  assert.equal(schema.properties.name.type, sdk.ValueType.String);
});

test("Zod3 and existing patched BetterAuth peers retain their original dependency families", () => {
  for (const importer of ["apps/web", "packages/contracts", "services/govern", "services/iw-agent-runtime"]) {
    const item = dependency(importer, ["zod"]);
    assert.equal(item.package.version, "3.25.76", importer);
    assert.deepEqual(item.load().z.object({ value: item.load().z.string() }).parse({ value: "fixture" }), { value: "fixture" });
  }
  const betterAuth = dependency("apps/web", ["@neondatabase/auth", "better-auth"]);
  assert.equal(betterAuth.package.version, "1.7.14");
  assert.equal(dependency("apps/web", ["@neondatabase/auth", "better-auth", "zod"]).package.version, "4.6.7");
});
