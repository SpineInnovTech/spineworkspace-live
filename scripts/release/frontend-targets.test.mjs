import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { FRONTEND_ORDER, FRONTEND_TARGETS, PRODUCT_TARGETS, hostsFor, missingTargets, ownerOf, targetsPresent } from "./frontend-targets.mjs";

const ROOT = new URL("../..", import.meta.url).pathname;

test("the canonical seven product applications are declared, plus the Human Workbench during migration", () => {
  assert.deepEqual(PRODUCT_TARGETS, ["marketing", "agentic-home", "platform", "admin", "spine-fabric", "docs", "one-auth"]);
  assert.equal(PRODUCT_TARGETS.length, 7);
  assert.deepEqual(FRONTEND_ORDER, ["marketing", "web", "agentic-home", "platform", "admin", "spine-fabric", "docs", "one-auth"]);
  assert.equal(FRONTEND_TARGETS.web.migration, true, "apps/web stays deployable while work moves to domain repos");
  for (const target of FRONTEND_ORDER) {
    const entry = FRONTEND_TARGETS[target];
    assert.ok(entry.app.startsWith("apps/"), target + " app dir");
    assert.match(entry.worker, /^spineworkspace-[a-z-]+$/, target + " worker");
    assert.match(entry.host, /^([a-z0-9-]+\.)?spineworkspace\.com$/, target + " host");
  }
});

test("no host or worker has two owners", () => {
  const hosts = new Map(), workers = new Map();
  for (const target of FRONTEND_ORDER) {
    for (const host of hostsFor(target)) {
      assert.equal(hosts.get(host) ?? target, target, host + " claimed twice");
      hosts.set(host, target);
      assert.equal(ownerOf(host), FRONTEND_TARGETS[target].worker);
    }
    const worker = FRONTEND_TARGETS[target].worker;
    assert.equal(workers.get(worker) ?? target, target, worker + " claimed twice");
    workers.set(worker, target);
  }
});

test("a release plan for one app can only touch that app's hosts", () => {
  assert.deepEqual(hostsFor("web"), ["app.spineworkspace.com"]);
  assert.deepEqual(hostsFor("marketing"), ["spineworkspace.com", "www.spineworkspace.com"]);
  for (const target of FRONTEND_ORDER) {
    for (const host of hostsFor(target)) {
      for (const other of FRONTEND_ORDER.filter(t => t !== target)) {
        assert.ok(!hostsFor(other).includes(host), other + " may not touch " + host);
      }
    }
  }
  assert.throws(() => hostsFor("nope"), /Unknown frontend target/);
});

test("each target declares the bindings its app needs to activate", () => {
  for (const target of FRONTEND_ORDER) {
    const bindings = FRONTEND_TARGETS[target].bindings;
    assert.ok(Array.isArray(bindings), target);
    for (const entry of bindings) {
      assert.equal(entry.length, 2, target + " binding is [name, type]");
      assert.equal(typeof entry[0], "string");
      assert.ok(["service", "secret_text", "plain_text"].includes(entry[1]), target + ": " + entry[1]);
    }
  }
});

test("targets without an app directory or config are reported, not dropped", () => {
  const present = targetsPresent(fs, ROOT);
  const missing = missingTargets(fs, ROOT);
  assert.equal(new Set([...present, ...missing]).size, FRONTEND_ORDER.length);
  for (const target of FRONTEND_ORDER) {
    assert.ok(present.includes(target), target + " should be present");
  }
  // Every target now carries an app directory and a Worker config. `platform`
  // stays registered but unreleasable: ADR-2026-11-26-02 freezes its Worker until
  // platform.spineworkspace.com stops being served by the Lovable console.
  assert.deepEqual(missing, [], "no target is missing an app dir or wrangler config");
});
