import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { FRONTEND_ORDER, FRONTEND_TARGETS, hostsFor, missingTargets, ownerOf, targetsPresent } from "./frontend-targets.mjs";

const ROOT = new URL("../..", import.meta.url).pathname;

test("all seven applications are declared", () => {
  assert.deepEqual(FRONTEND_ORDER, ["marketing", "web", "agentic-home", "platform", "admin", "docs", "one-auth"]);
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
  for (const target of ["marketing", "web", "platform", "admin", "agentic-home"]) {
    assert.ok(present.includes(target), target + " should be present");
  }
  assert.ok(missing.includes("one-auth"), "one-auth has no app directory yet and must be reported");
});
