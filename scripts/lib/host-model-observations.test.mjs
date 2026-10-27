import { test } from "node:test";
import assert from "node:assert/strict";
import { hostModelObjects } from "./host-model-observations.mjs";
test("model-only host observations retain opaque IDs and exclude profile aliases", () => {
  const nodes = [
    { object_type: "model_profile", bindings: [{ host: "host-a", model_id: "Vendor/Case+ID" }] },
    { object_type: "model_profile", identity_key: "iw-balanced", bindings: [{ host: "host-a" }] },
    { object_type: "model_profile", bindings: [{ host: "host-b", model_id: "other" }] },
  ];
  const objects = hostModelObjects(nodes, "host-a");
  assert.equal(objects.length, 1);
  assert.equal(objects[0].metadata.model_id, "Vendor/Case+ID");
  assert.match(objects[0].object_key, /^model_profile:[a-f0-9]{64}$/);
});
