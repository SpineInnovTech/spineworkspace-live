import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";

const reporter = fileURLToPath(new URL("./node-junit-reporter.mjs", import.meta.url));
function runFixture(source, extraFiles = {}) {
  const directory = mkdtempSync(join(tmpdir(), "spine-junit-"));
  try {
    const main = join(directory, "case.test.mjs"),
      output = join(directory, "results.xml");
    writeFileSync(main, source);
    for (const [name, content] of Object.entries(extraFiles))
      writeFileSync(join(directory, name), content);
    const result = spawnSync(
      process.execPath,
      [
        "--test",
        `--test-reporter=${reporter}`,
        `--test-reporter-destination=${output}`,
        main,
        ...Object.keys(extraFiles).map((name) => join(directory, name)),
      ],
      {
        encoding: "utf8",
        timeout: 20_000,
        env: { PATH: process.env.PATH, HOME: process.env.HOME },
      }
    );
    assert.equal(result.error, undefined);
    assert.equal(result.signal, null);
    const xml = readFileSync(output, "utf8");
    // Python is already used by the release SQLite proofs. Its independent
    // strict XML parser verifies syntax as well as CircleCI's flat hierarchy.
    const parsed = spawnSync(
      "python3",
      [
        "-c",
        `
import json, sys, xml.etree.ElementTree as ET
root = ET.fromstring(sys.stdin.read())
assert root.tag == "testsuites"
assert all(s.tag == "testsuite" for s in root)
cases = []
for suite in root:
    assert all(c.tag in ("testcase", "system-out", "system-err") for c in suite)
    entries = suite.findall("testcase")
    assert int(suite.attrib["tests"]) == len(entries)
    assert int(suite.attrib["failures"]) == sum(len(c.findall("failure")) for c in entries)
    assert int(suite.attrib["skipped"]) == sum(len(c.findall("skipped")) for c in entries)
    for c in entries:
        failure = c.find("failure")
        cases.append({"name": c.attrib["name"], "file": c.attrib["file"],
          "failures": len(c.findall("failure")), "skipped": len(c.findall("skipped")),
          "message": failure.attrib.get("message") if failure is not None else None})
assert int(root.attrib["tests"]) == len(cases)
assert int(root.attrib["failures"]) == sum(c["failures"] for c in cases)
assert int(root.attrib["skipped"]) == sum(c["skipped"] for c in cases)
print(json.dumps({"cases": cases, "suites": len(root)}))
`,
      ],
      { input: xml, encoding: "utf8", timeout: 10_000 }
    );
    assert.equal(parsed.error, undefined);
    assert.equal(parsed.status, 0, parsed.stderr);
    const { cases, suites } = JSON.parse(parsed.stdout);
    return { status: result.status, cases, suites, xml };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("actual Node output wraps standalone and nested cases in flat per-file suites", () => {
  const result = runFixture(
    `import {test,describe,it} from 'node:test';
    test('plain',()=>{}); describe('outer',()=>describe('inner',()=>it('leaf',()=>{})));
    test('parent',async t=>{await t.test('child',()=>{})});`,
    {
      "second.test.mjs": "import {test} from 'node:test'; test('second',()=>{});",
    }
  );
  assert.equal(result.status, 0);
  assert.equal(result.suites, 2);
  assert.equal(result.cases.length, 5);
  assert.ok(result.cases.some((c) => c.name === "outer > inner > leaf"));
  assert.ok(result.cases.some((c) => c.name === "parent > child"));
  assert.ok(result.cases.every((c) => c.file.endsWith(".test.mjs")));
});

test("actual failure status and XML-sensitive Unicode diagnostics survive reporting", () => {
  const result = runFixture(`import {test} from 'node:test';
    test('name <&" 😀',()=>{console.log('output <& ]]>'+String.fromCharCode(0));throw Error('broken <&" ]]>'+String.fromCharCode(1)+' 😀')});`);
  assert.equal(result.status, 1);
  assert.equal(result.cases[0].name, 'name <&" 😀');
  assert.equal(result.cases[0].failures, 1);
  assert.equal(result.cases[0].message, 'broken <&" ]]>� 😀');
  assert.ok(result.xml.includes("<system-out>"));
});

test("skipped and failing TODO cases are reported as skips without changing the successful CLI status", () => {
  const result = runFixture(`import {test} from 'node:test';
    test('skip',{skip:'later <&"'},()=>{}); test('todo',{todo:'tracked'},()=>{throw Error('expected TODO')});`);
  assert.equal(result.status, 0);
  assert.deepEqual(
    result.cases.map((c) => [c.skipped, c.failures]),
    [
      [1, 0],
      [1, 0],
    ]
  );
});

test("nested parent assertions, suite hook failures and startup errors cannot become successful reports", () => {
  const result = runFixture(
    `import {test,describe,it,before} from 'node:test';
    test('parent',async t=>{await t.test('child',()=>{});throw Error('own parent assertion')});
    describe('hook',()=>{before(()=>{throw Error('before failed')});it('blocked',()=>{})});`,
    {
      "crash.test.mjs": "throw Error('startup <& failure');",
    }
  );
  assert.equal(result.status, 1);
  assert.ok(result.cases.some((c) => c.name === "parent" && c.message === "own parent assertion"));
  assert.ok(result.cases.some((c) => c.name === "hook" && c.failures === 1));
  assert.ok(result.cases.some((c) => c.file.endsWith("crash.test.mjs") && c.failures === 1));
});

test("CircleCI, GitHub and Vercel preserve identical release checks and upload real JUnit", () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const circle = parse(read(".circleci/config.yml"));
  const github = parse(read(".github/workflows/gate.yml"));
  const vercel = JSON.parse(read("scripts/vercel-ci/gates.json"));
  const command = circle.jobs.gate.steps.find((s) => s.run?.command?.includes("release-plan.xml"))
    .run.command;
  const githubCommand = Object.values(github.jobs)
    .flatMap((j) => j.steps ?? [])
    .find((s) => s.run?.includes("release-plan.xml")).run;
  assert.equal(command.trim(), githubCommand.trim());
  assert.equal(
    command.trim(),
    vercel.find((g) => g.command.includes("release-plan.xml")).command.trim()
  );
  assert.ok(command.includes("--test-reporter=./scripts/circleci/node-junit-reporter.mjs"));
  assert.ok(command.includes("scripts/circleci/node-junit-reporter.test.mjs"));
  assert.ok(
    command.includes("--test-reporter-destination=/tmp/circleci-test-results/release-plan.xml")
  );
  assert.ok(
    circle.jobs.gate.steps.some((s) => s.store_test_results?.path === "/tmp/circleci-test-results")
  );
});
