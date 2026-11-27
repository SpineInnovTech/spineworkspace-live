import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";

const root = resolve(
  process.env.SPINE_DEPENDENCY_REPO_ROOT ??
    resolve(dirname(fileURLToPath(import.meta.url)), "../..")
);
const owner = (path) => createRequire(resolve(root, path, "package.json"));
const child = (parent, name) => createRequire(parent.resolve(name));
const packageRoot = (parent, name) => {
  let directory = dirname(parent.resolve(name));
  for (;;) {
    try {
      if (JSON.parse(readFileSync(join(directory, "package.json"), "utf8")).name === name) {
        return directory;
      }
    } catch {
      /* A compiled entry may be below its package manifest. */
    }
    const next = dirname(directory);
    assert.notEqual(next, directory, `Could not locate package ${name}`);
    directory = next;
  }
};
const descopeOwner = owner("packages/descope-mcp");
const descope = child(descopeOwner, "@descope/mcp-express");
const descopeSchemas = join(dirname(descopeOwner.resolve("@descope/mcp-express")), "schemas");
const tinyify = child(child(descopeOwner, "@infisical/sdk"), "tinyify");

function denyNetwork(t) {
  return t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Dependency fixtures must not contact external services");
  });
}

test("tinyify retains its synchronous Terser API after the scoped patch", (t) => {
  denyNetwork(t);
  const result = tinyify("terser").minify(
    "function sum(a,b){return a+b} globalThis.answer=sum(2,3)",
    { compress: true, mangle: true }
  );
  assert.equal(result.error, undefined);
  assert.equal(typeof result.code, "string");
  const context = {};
  runInNewContext(result.code, context);
  assert.equal(context.answer, 5);
});

test("shared Zod4 rejects oversized invalid collections before parsing elements", (t) => {
  denyNetwork(t);
  const { z } = owner("packages/contracts")("zod");
  let inspected = 0;
  const schema = z
    .array(
      z.preprocess((value) => {
        inspected++;
        return value;
      }, z.string())
    )
    .max(2);
  const result = schema.safeParse(Array(10000).fill(5));
  assert.equal(result.success, false);
  assert.equal(inspected, 0);
  assert.equal(result.error.issues.length, 1);
  assert.equal(schema.safeParse(["a", "b"]).success, true);
});

test("Descope schema patch preserves default denial and validates bounded OAuth metadata", (t) => {
  denyNetwork(t);
  const { OAuthClientMetadataSchema } = descope(join(descopeSchemas, "oauth.js"));
  const { AuthInfoSchema } = descope(join(descopeSchemas, "auth.js"));
  const { AuthorizationServerOptionsSchema } = descope(join(descopeSchemas, "options.js"));
  assert.equal(AuthorizationServerOptionsSchema.parse({}).isDisabled, true);
  assert.equal(
    OAuthClientMetadataSchema.safeParse({ redirect_uris: ["https://fixture.invalid/callback"] })
      .success,
    true
  );
  assert.equal(
    OAuthClientMetadataSchema.safeParse({ redirect_uris: ["not a url"] }).success,
    false
  );
  const oversized = OAuthClientMetadataSchema.safeParse({ redirect_uris: Array(10000).fill(4) });
  assert.equal(oversized.success, false);
  assert.equal(oversized.error.issues.length, 1);
  assert.equal(
    AuthInfoSchema.safeParse({ token: "fixture", clientId: "fixture", scopes: ["company:read"] })
      .success,
    true
  );
  assert.equal(
    AuthInfoSchema.safeParse({
      token: "fixture",
      clientId: "fixture",
      scopes: Array(10000).fill(4),
    }).error.issues.length,
    1
  );
});

test("Descope declarations preserve public aliases and typed validation", (t) => {
  denyNetwork(t);
  const ts = owner(".")("typescript");
  const directory = mkdtempSync(join(tmpdir(), "spine-descope-types-"));
  const descopeRoot = packageRoot(descopeOwner, "@descope/mcp-express");
  try {
    for (const format of ["cjs", "esm"]) {
      const schemas = join(descopeRoot, "dist", format, "schemas");
      const file = join(directory, `${format}.mts`);
      writeFileSync(
        file,
        `
        import type { AuthInfo } from ${JSON.stringify(join(schemas, "auth.js"))};
        import type { DescopeErrorResponse } from ${JSON.stringify(join(schemas, "descope.js"))};
        import type { OAuthMetadata, OAuthErrorResponse, OAuthClientMetadata, OAuthClientInformation,
          OAuthClientInformationFull, OAuthClientRegistrationError, ProtectedResourceMetadata }
          from ${JSON.stringify(join(schemas, "oauth.js"))};
        import type { Scope, AttributeScope, PermissionScope, VerifyTokenOptions,
          DynamicClientRegistrationOptions, AuthorizationServerOptions, DescopeMcpProviderOptions }
          from ${JSON.stringify(join(schemas, "options.js"))};
        const valid: AuthInfo = { token: "fixture", clientId: "fixture", scopes: ["company:read"] };
        const client: OAuthClientMetadata = { redirect_uris: ["https://fixture.invalid/callback"] };
        // @ts-expect-error Token fields must remain strings after the dependency migration.
        const invalid: AuthInfo = { token: 5, clientId: "fixture", scopes: [] };
        // @ts-expect-error Redirect collections must retain their validated element type.
        const badClient: OAuthClientMetadata = { redirect_uris: [5] };
        void [valid, client, invalid, badClient];
      `
      );
      const program = ts.createProgram([file], {
        noEmit: true,
        strict: true,
        skipLibCheck: true,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
        types: [],
      });
      const diagnostics = ts.getPreEmitDiagnostics(program);
      assert.equal(
        diagnostics.length,
        0,
        ts.formatDiagnosticsWithColorAndContext(diagnostics, {
          getCanonicalFileName: (name) => name,
          getCurrentDirectory: () => directory,
          getNewLine: () => "\n",
        })
      );
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("Vitest resolves fixed Vite8 and produces a real bundle", async (t) => {
  denyNetwork(t);
  const rootRequire = owner(".");
  const vitest = child(rootRequire, "vitest");
  const vite = await import(pathToFileURL(vitest.resolve("vite")).href);
  assert.equal(
    JSON.parse(readFileSync(join(packageRoot(vitest, "vite"), "package.json"), "utf8")).version,
    "8.1.6"
  );
  const directory = mkdtempSync(join(tmpdir(), "spine-dependency-vite-"));
  try {
    const entry = join(directory, "entry.js");
    writeFileSync(entry, "export const answer = 6 * 7;\n");
    const result = await vite.build({
      configFile: false,
      logLevel: "silent",
      build: { write: false, minify: false, lib: { entry, formats: ["es"] } },
    });
    assert.match((Array.isArray(result) ? result[0] : result).output[0].code, /42/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
