import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, relative } from "node:path";
import test from "node:test";
import ts from "typescript";

const root = fileURLToPath(new URL("../../", import.meta.url));

test("Gateway source graph has no frontend dependencies", () => {
  const configFile = resolve(root, "services/gateway/tsconfig.json");
  const loaded = ts.readConfigFile(configFile, ts.sys.readFile);
  assert.equal(loaded.error, undefined);
  const config = ts.parseJsonConfigFileContent(
    loaded.config,
    ts.sys,
    resolve(root, "services/gateway")
  );
  assert.equal(config.errors.length, 0);
  const program = ts.createProgram(config.fileNames, config.options);
  const frontendSources = program
    .getSourceFiles()
    .map((file) => relative(root, file.fileName))
    .filter((file) => file.startsWith("apps/"));
  assert.deepEqual(
    frontendSources,
    [],
    "Retained Gateway code must not import an outgoing frontend"
  );
  const unresolved = program.getOptionsDiagnostics().concat(program.getSyntacticDiagnostics());
  assert.equal(
    unresolved.length,
    0,
    ts.formatDiagnosticsWithColorAndContext(unresolved, {
      getCanonicalFileName: (file) => file,
      getCurrentDirectory: () => root,
      getNewLine: () => "\n",
    })
  );
});

test("Web compatibility path delegates to one retained projection registry", () => {
  const source = readFileSync(
    resolve(root, "apps/web/lib/projection-registry/registry.ts"),
    "utf8"
  );
  assert.match(
    source,
    /export \* from "@spineworkspace\/workbench-config\/projection-registry\/registry"/
  );
  assert.doesNotMatch(source, /const PROJECTION_REGISTRY/);
});
