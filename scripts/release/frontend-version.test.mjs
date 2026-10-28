import assert from "node:assert/strict";
import test from "node:test";
import { uploadedFrontendVersion } from "./frontend-version.mjs";

test("activation selects only the version uploaded for the immutable candidate", () => {
  const sha = "a".repeat(40), tag = "release-attempt";
  const version = {id:"12345678-1234-1234-1234-123456789012", annotations:{"workers/tag":tag,"workers/message":`Production candidate ${sha}`}};
  assert.equal(uploadedFrontendVersion({items:[version]}, tag, sha), version.id);
  for (const items of [[], [version,version], [{...version,id:"invalid"}], [{...version,annotations:{"workers/tag":tag,"workers/message":"other commit"}}]])
    assert.throws(() => uploadedFrontendVersion({items}, tag, sha));
});
