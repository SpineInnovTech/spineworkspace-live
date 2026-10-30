import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const MINIMUM = [1, 20, 12];
const importers = ["apps/web", "apps/marketing"];

function compare(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return 0;
}

function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(value);
  assert.ok(match, `version ${value}`);
  return match.slice(1, 4).map(Number);
}

function caretMinimum(specifier) {
  const match = /^\^(\d+\.\d+\.\d+)$/.exec(specifier);
  assert.ok(match, `caret specifier ${specifier}`);
  return parseVersion(match[1]);
}

function adapterPin(lock, importer) {
  const start = lock.indexOf(`\n  ${importer}:\n`);
  assert.notEqual(start, -1, importer);
  const next = lock.indexOf("\n\n  ", start + 1);
  const block = lock.slice(start, next === -1 ? undefined : next);
  const match = block.match(
    /'@opennextjs\/cloudflare':\n\s+specifier: (\^[0-9]+\.[0-9]+\.[0-9]+)\n\s+version: ([0-9]+\.[0-9]+\.[0-9]+)/
  );
  assert.ok(match, `${importer} OpenNext pin`);
  return { specifier: match[1], version: match[2] };
}

test("web and marketing resolve an OpenNext release that inlines preview-props.json", () => {
  const lock = readFileSync("pnpm-lock.yaml", "utf8");
  for (const importer of importers) {
    const pkg = JSON.parse(readFileSync(`${importer}/package.json`, "utf8"));
    const declared = pkg.devDependencies?.["@opennextjs/cloudflare"]
      ?? pkg.dependencies?.["@opennextjs/cloudflare"];
    assert.ok(compare(caretMinimum(declared), MINIMUM) >= 0, `${importer} declares ${declared}`);
    const pin = adapterPin(lock, importer);
    assert.equal(pin.specifier, declared);
    assert.ok(compare(parseVersion(pin.version), MINIMUM) >= 0, `${importer} resolves ${pin.version}`);
  }
});
