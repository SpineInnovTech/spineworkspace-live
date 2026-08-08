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
const contractPath = path.join(repositoryRoot, "docs/architecture/total-end-state-contract.json");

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
  contract.entity360.liveEntity.requires = [];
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
  contract.runtime.projectionReadPath = ["Gateway", "Spine"];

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
