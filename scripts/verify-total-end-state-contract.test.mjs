import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  parseTotalEndStateContract,
  validateTotalEndStateContract,
} from "./validate-total-end-state-contract.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The contract moved into docs/architecture/archive/ during the documentation
// consolidation; the artifact is intact, only its location changed. Following it
// keeps this gate live rather than failing every run on a missing file.
const contractPath = path.join(
  repositoryRoot,
  "docs/architecture/archive/total-end-state-contract.json"
);

async function readContract() {
  return JSON.parse(await readFile(contractPath, "utf8"));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

test("accepts the complete, deployable total end-state contract", async () => {
  const result = validateTotalEndStateContract(await readContract());

  assert.deepEqual(result, { valid: true, errors: [] });
});

test("parses a serialized contract before validating it", async () => {
  const serializedContract = JSON.stringify(await readContract());

  const result = validateTotalEndStateContract(parseTotalEndStateContract(serializedContract));

  assert.deepEqual(result, { valid: true, errors: [] });
});

test("rejects a host topology that can fall back from an unknown host", async () => {
  const contract = clone(await readContract());
  contract.runtime.unknownHostPolicy = "fallback_to_another_projection";

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /unknown host policy must be fail_closed/i);
});

test("rejects a topology that omits an operational host", async () => {
  const contract = clone(await readContract());
  contract.topology.operationalHosts.pop();

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /operational hosts must contain exactly 18/i);
});

test("rejects a replacement host even when the operational host count is unchanged", async () => {
  const contract = clone(await readContract());
  contract.topology.operationalHosts[0].hostname = "unrecognized.spineworkspace.com";

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /canonical 18-host topology/);
});

test("returns validation errors for malformed JSON shapes instead of throwing", async () => {
  const contract = clone(await readContract());
  contract.topology.sharedHosts = {};

  assert.doesNotThrow(() => validateTotalEndStateContract(contract));
  assert.equal(validateTotalEndStateContract(contract).valid, false);
});

test("rejects unvalidated machine-contract metadata changes", async () => {
  const contract = clone(await readContract());
  contract.schemaVersion = "0.0";
  contract.topology.sharedHosts[0].surface = "unknown_surface";
  contract.topology.operationalHosts[0].projectionId = "unknown_projection";
  contract.entity360.liveEntity.disclosures = [];
  contract.capabilityModel.capability = "unknown_contract";

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /schema version/i);
  assert.match(result.errors.join("\n"), /separately owned canonical surfaces/i);
  assert.match(result.errors.join("\n"), /canonical 18-host topology/i);
  assert.match(result.errors.join("\n"), /live entity disclosure/i);
  assert.match(result.errors.join("\n"), /Capability, Tool, Integration, and Action/);
});

test("rejects a runtime that bypasses the Projection Engine", async () => {
  const contract = clone(await readContract());
  contract.runtime.readPath = ["Browser", "Gateway", "Spine"];

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /Gateway → Projection Engine → Spine/);
});

test("rejects an Entity 360 model without every maturity state", async () => {
  const contract = clone(await readContract());
  contract.entity360.maturityStates = ["not_formed", "forming", "partial", "formed"];

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /Entity 360 maturity states/);
});

test("rejects approval that is not bound to a concrete pending proposal", async () => {
  const contract = clone(await readContract());
  contract.governance.approval.requiresConcretePendingProposal = false;

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /requires a concrete pending proposal/);
});

test("rejects a contract that permits host credentials on the Spine network", async () => {
  const contract = clone(await readContract());
  contract.security.hostCredentialsTraverseSpine = true;

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /Host credentials must not traverse the Spine network/);
});

test("rejects controls that are global or can approve without matching authority", async () => {
  const contract = clone(await readContract());
  contract.governance.controls.globalSticky = true;
  contract.governance.approval.requiresMatchingAuthority = false;

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /controls must be contextual/);
  assert.match(result.errors.join("\n"), /matching authority/);
});

test("rejects missing or substituted Live Entity and Entity 360 disclosures", async () => {
  const disclosureSets = [
    {
      location: "live entity",
      disclosures: [
        "canonical_identity",
        "lifecycle_state",
        "external_identities",
        "source_provenance",
        "freshness_or_sync_status",
        "evidence",
        "known_relationships",
        "unresolved_link_state",
      ],
      assign(contract, value) {
        contract.entity360.liveEntity.disclosures = value;
      },
    },
    {
      location: "Entity 360",
      disclosures: [
        "coverage",
        "freshness",
        "provenance",
        "confidence",
        "uncertainty",
        "missing_relationship_classes",
        "unresolved_links",
      ],
      assign(contract, value) {
        contract.entity360.disclosures = value;
      },
    },
  ];

  for (const { location, disclosures, assign } of disclosureSets) {
    const missing = clone(await readContract());
    assign(
      missing,
      disclosures.filter((disclosure) => disclosure !== disclosures[0])
    );
    assert.equal(
      validateTotalEndStateContract(missing).valid,
      false,
      `${location} rejects a missing disclosure`
    );

    const substituted = clone(await readContract());
    assign(substituted, ["unapproved_disclosure", ...disclosures.slice(1)]);
    assert.equal(
      validateTotalEndStateContract(substituted).valid,
      false,
      `${location} rejects a substituted disclosure`
    );
  }
});

test("rejects each missing or substituted Workbench composition input", async () => {
  const inputs = [
    "hostname",
    "role",
    "department",
    "industry",
    "active_entity_or_work",
    "policy",
    "permissions",
    "available_capabilities",
  ];
  const navigation = {
    common: "shared_across_operational_hosts",
    work: "from_active_projection",
    platform: { hostname: "platform.spineworkspace.com", owner: "apps/platform" },
  };

  for (const input of inputs) {
    const missing = clone(await readContract());
    missing.runtime.workbenchComposition = {
      inputs: inputs.filter((value) => value !== input),
      navigation,
    };
    assert.equal(validateTotalEndStateContract(missing).valid, false, `rejects missing ${input}`);

    const substituted = clone(await readContract());
    substituted.runtime.workbenchComposition = {
      inputs: inputs.map((value) => (value === input ? "unapproved_input" : value)),
      navigation,
    };
    assert.equal(
      validateTotalEndStateContract(substituted).valid,
      false,
      `rejects substituted ${input}`
    );
  }
});

test("rejects navigation that does not use its governed source", async () => {
  const navigation = {
    common: "shared_across_operational_hosts",
    work: "from_active_projection",
    platform: { hostname: "platform.spineworkspace.com", owner: "apps/platform" },
  };
  const mutations = [
    (value) => ({ ...value, common: "from_active_projection" }),
    (value) => ({ ...value, work: "shared_across_operational_hosts" }),
    (value) => ({
      ...value,
      platform: { ...value.platform, hostname: "founder.spineworkspace.com" },
    }),
    (value) => ({ ...value, platform: { ...value.platform, owner: "apps/web" } }),
  ];

  for (const mutate of mutations) {
    const contract = clone(await readContract());
    contract.runtime.workbenchComposition = {
      inputs: [
        "hostname",
        "role",
        "department",
        "industry",
        "active_entity_or_work",
        "policy",
        "permissions",
        "available_capabilities",
      ],
      navigation: mutate(navigation),
    };
    assert.equal(validateTotalEndStateContract(contract).valid, false);
  }
});

test("rejects a governed write that bypasses its execution path or payload boundary", async () => {
  const contract = clone(await readContract());
  contract.governance.writePath = [
    "Browser/Twin",
    "governed command",
    "owning integration/host",
    "reconciliation",
    "Spine",
  ];
  contract.security.allowedSpineTraversalFields = [
    "descriptors",
    "opaque_route_references",
    "intent",
    "bounded_context",
    "evidence",
    "approval",
    "execution_status",
    "results",
    "host_credentials",
  ];

  const result = validateTotalEndStateContract(contract);

  assert.equal(result.valid, false);
});

test("accepts status and rejects execution_status as a Spine traversal-field substitute", async () => {
  const canonical = clone(await readContract());
  canonical.security.allowedSpineTraversalFields = [
    "descriptors",
    "opaque_route_references",
    "intent",
    "bounded_context",
    "evidence",
    "approval",
    "status",
    "results",
  ];
  assert.equal(validateTotalEndStateContract(canonical).valid, true);

  const substituted = clone(canonical);
  substituted.security.allowedSpineTraversalFields[6] = "execution_status";
  assert.equal(validateTotalEndStateContract(substituted).valid, false);
});

test("rejects donor runtime policy that permits copied donor boundaries in apps/web", async () => {
  const contract = clone(await readContract());
  contract.runtime.donorRuntimePolicy = {
    independentDonorAppDeploymentAllowed: false,
    appsWeb: {
      prohibited: ["copied_donor_shells", "copied_donor_authentication"],
    },
  };

  assert.equal(validateTotalEndStateContract(contract).valid, false);
});

test("rejects donor runtime policy that enables independent donor app deployment", async () => {
  const contract = clone(await readContract());
  contract.runtime.donorRuntimePolicy.independentDonorAppDeploymentAllowed = true;

  assert.equal(validateTotalEndStateContract(contract).valid, false);
});
