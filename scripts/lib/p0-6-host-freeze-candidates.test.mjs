#!/usr/bin/env node
import assert from "node:assert/strict";
import { buildHostFreezeCandidates } from "./p0-6-host-freeze-candidates.mjs";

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

console.log("p0-6-host-freeze-candidates.test.mjs — pass");
