#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  evaluateAuthorizedSourcePlane,
  isHostConnectorAuthorized,
} from "./p0-6-authorized-source-plane.mjs";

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
assert.ok(iwNative.warnings.some((w) => w.includes("IW-native") || w.includes("siloed")));

// Unauthorized / degraded host attachments are discovered but do not authorize the plane
assert.equal(
  isHostConnectorAuthorized({
    provider: "pipedrive",
    status: "attached",
    authorization_status: "unauthorized",
    health: "healthy",
  }),
  false
);
assert.equal(
  isHostConnectorAuthorized({
    provider: "gmail",
    status: "attached",
    authorization_status: "unknown",
    health: "degraded",
  }),
  false
);
assert.equal(
  isHostConnectorAuthorized({
    provider: "customer-io",
    status: "attached",
    authorization_status: "authenticated",
    health: "healthy",
  }),
  true
);

const hostNeedsReauth = evaluateAuthorizedSourcePlane({
  host: {
    hosts: [
      {
        id: "devin",
        state: "reported",
        connectors: [
          {
            provider: "pipedrive",
            status: "attached",
            authorization_status: "unauthorized",
            health: "healthy",
          },
          {
            provider: "customer-io",
            status: "attached",
            authorization_status: "authenticated",
            health: "healthy",
          },
          {
            provider: "gmail",
            status: "attached",
            authorization_status: "unknown",
            health: "degraded",
          },
        ],
      },
    ],
  },
});
assert.equal(hostNeedsReauth.categories.crm.ready, false);
assert.equal(hostNeedsReauth.categories.crm.host_discovered_not_authorized, 1);
assert.equal(hostNeedsReauth.categories.communication.ready, true);
assert.equal(hostNeedsReauth.categories.communication.preferred_plane, "host");
assert.ok(hostNeedsReauth.warnings.some((w) => w.includes("re-authorize on the host")));
assert.equal(hostNeedsReauth.ownership_model, "discover-host-and-managed-only");

// Customer Zero Cap-First path: host communication + managed Linear + managed HubSpot ACTIVE → plane ready
const czHubspotReady = evaluateAuthorizedSourcePlane({
  host: {
    hosts: [
      {
        id: "devin",
        state: "reported",
        connectors: [
          {
            provider: "pipedrive",
            status: "attached",
            authorization_status: "unauthorized",
            health: "healthy",
          },
          {
            provider: "customer-io",
            status: "attached",
            authorization_status: "authenticated",
            health: "healthy",
          },
          {
            provider: "mailerlite",
            status: "attached",
            authorization_status: "authenticated",
            health: "healthy",
          },
        ],
      },
    ],
  },
  managed: {
    results: {
      hubspot: {
        status: "active",
        accounts: [{ id: "hubspot_cz", alias: "cz-crm-hubspot", status: "active" }],
      },
      linear: {
        status: "active",
        accounts: [{ id: "linear_shawn-avowed", alias: "cz-support", status: "active" }],
      },
    },
  },
});
assert.equal(czHubspotReady.ready, true);
assert.equal(czHubspotReady.categories.crm.preferred_plane, "managed");
assert.equal(czHubspotReady.categories.crm.candidates[0].connection_id, "hubspot_cz");
assert.equal(czHubspotReady.categories.support.preferred_plane, "managed");
assert.equal(czHubspotReady.categories.communication.preferred_plane, "host");
assert.equal(czHubspotReady.categories.crm.host_discovered_not_authorized, 1);

console.log("p0-6-authorized-source-plane.test.mjs — pass");
