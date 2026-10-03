#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  buildHostFreezeCandidates,
  buildManagedFreezeCandidates,
} from "./p0-6-host-freeze-candidates.mjs";

const empty = buildHostFreezeCandidates({});
assert.equal(empty.plane_ready, false);
assert.equal(empty.crm.authorized.length, 0);

const fromEstate = buildHostFreezeCandidates({
  host: {
    hosts: [
      {
        id: "devin",
        state: "reported",
        report_id: "hr_devin_test",
        connectors: [
          {
            provider: "pipedrive",
            connection_id: "host:devin:pipedrive-openapi",
            status: "attached",
            authorization_status: "unauthorized",
            health: "healthy",
          },
          {
            provider: "customer-io",
            connection_id: "host:devin:customer-io",
            status: "attached",
            authorization_status: "authenticated",
            health: "healthy",
          },
          {
            provider: "mailerlite",
            connection_id: "host:devin:mailerlite",
            status: "attached",
            authorization_status: "authenticated",
            health: "healthy",
          },
        ],
      },
    ],
  },
});

assert.deepEqual(fromEstate.host.type_candidates, ["devin"]);
assert.ok(fromEstate.host.installation_id_candidates.includes("hr_devin_test"));
assert.equal(fromEstate.communication.authorized.length, 2);
assert.ok(
  fromEstate.communication.authorized.some((c) => c.connection_id_candidates.includes("host:devin:customer-io"))
);
assert.equal(fromEstate.crm.authorized.length, 0);
assert.equal(fromEstate.crm.pending.length, 1);
assert.ok(
  fromEstate.crm.pending[0].provider === "pipedrive" ||
    fromEstate.crm.pending[0].provider === "pipedrive-openapi"
);
assert.match(fromEstate.crm.pending[0].operator_action, /Re-authorize on the host/);

const managed = buildManagedFreezeCandidates({
  results: {
    pipedrive: {
      status: "initiated",
      accounts: [{ id: "pipedrive_x", alias: "cz-crm", status: "initiated" }],
    },
    linear: {
      status: "active",
      accounts: [{ id: "linear_y", alias: "cz-support", status: "active" }],
    },
  },
});
assert.equal(managed.crm.pending.length, 1);
assert.equal(managed.support.active.length, 1);
assert.equal(managed.support.active[0].connection_id_candidates[0], "linear_y");

const withManaged = buildHostFreezeCandidates({
  host: {
    hosts: [
      {
        id: "devin",
        state: "reported",
        connectors: [
          {
            provider: "customer-io",
            connection_id: "host:devin:customer-io",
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
      pipedrive: {
        status: "initiated",
        accounts: [{ id: "pipedrive_x", status: "initiated" }],
      },
      linear: {
        status: "active",
        accounts: [{ id: "linear_y", status: "active" }],
      },
    },
  },
});
assert.equal(withManaged.crm.managed_pending.length, 1);
assert.equal(withManaged.support.managed_active.length, 1);
assert.equal(withManaged.communication.authorized.length, 1);

// HubSpot managed ACTIVE proposes CRM freeze candidates (Path M alternate)
const hubspotActive = buildHostFreezeCandidates({
  host: {
    hosts: [
      {
        id: "devin",
        state: "reported",
        report_id: "hr_devin_test",
        connectors: [
          {
            provider: "customer-io",
            connection_id: "host:devin:customer-io",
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
        accounts: [{ id: "linear_y", alias: "cz-support", status: "active" }],
      },
    },
  },
});
assert.equal(hubspotActive.plane_ready, true);
assert.equal(hubspotActive.crm.managed_active.length, 1);
assert.equal(hubspotActive.crm.managed_active[0].provider, "hubspot");
assert.equal(hubspotActive.crm.managed_active[0].connection_id_candidates[0], "hubspot_cz");
assert.equal(hubspotActive.support.managed_active.length, 1);

console.log("p0-6-host-freeze-candidates.test.mjs — pass");
