#!/usr/bin/env node
import assert from "node:assert/strict";
import { evaluateAuthorizedSourcePlane } from "./p0-6-authorized-source-plane.mjs";

const empty = evaluateAuthorizedSourcePlane({});
assert.equal(empty.ready, false);
assert.equal(empty.categories.crm.ready, false);

const hostOnly = evaluateAuthorizedSourcePlane({
  host: {
    hosts: [
      {
        id: "chatgpt",
        state: "reported",
        connectors: [
          { provider: "pipedrive", connection_id: "host:chatgpt:pipedrive" },
          { provider: "gmail", connection_id: "host:chatgpt:gmail" },
          { provider: "zendesk", connection_id: "host:chatgpt:zendesk" },
        ],
      },
    ],
  },
});
assert.equal(hostOnly.ready, true);
assert.equal(hostOnly.categories.crm.preferred_plane, "host");
assert.equal(hostOnly.categories.communication.preferred_plane, "host");
assert.equal(hostOnly.categories.support.preferred_plane, "host");

const managedOnly = evaluateAuthorizedSourcePlane({
  managed: {
    results: {
      gmail: { status: "active", accounts: [{ id: "g1", status: "active" }] },
      pipedrive: { status: "active", accounts: [{ id: "p1", status: "active" }] },
    },
  },
  freeze: {
    "support.provider": "linear",
    "support.connection_id": "ab_support",
  },
});
assert.equal(managedOnly.categories.communication.preferred_plane, "managed");
assert.equal(managedOnly.categories.crm.preferred_plane, "managed");
assert.equal(managedOnly.ready, true);

const iwNative = evaluateAuthorizedSourcePlane({
  d1: {
    d1_connections: [
      { id: "d1-crm", provider: "pipedrive" },
      { id: "d1-mail", provider: "google-mail" },
      { id: "d1-sup", provider: "zendesk" },
    ],
  },
});
assert.equal(iwNative.ready, true);
assert.ok(iwNative.warnings.some((w) => w.includes("IW-native")));

console.log("p0-6-authorized-source-plane.test.mjs — pass");
