import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SERVICES } from "./circleci-release-plan.mjs";
import {
  composeProductReleaseManifest,
  loadProductReleaseTopology,
  validateProductReleaseTopology,
} from "./product-release-manifest.mjs";

const previousSha = "a".repeat(40);
const nextSha = "b".repeat(40);
const topology = loadProductReleaseTopology();
const previousManifest = {
  artifacts: SERVICES.map((target) => ({
    target,
    versionId: `previous-${target}`,
    sourceCommitSha: previousSha,
  })),
};

describe("product release manifest", () => {
  test("maps the verified logical product topology to registered release targets", () => {
    assert.deepEqual(validateProductReleaseTopology(topology), []);
    const corporate = topology.surfaces.find((surface) => surface.id === "corporate-marketing");
    const product = topology.surfaces.find((surface) => surface.id === "product-marketing");
    assert.deepEqual(corporate.artifactTargets, ["marketing"]);
    assert.deepEqual(product.artifactTargets, ["marketing"]);
    assert.equal(
      topology.knownGaps.some((gap) => gap.id === "platform-control-board"),
      true
    );
  });

  test("records deployed and unchanged artifacts in one immutable product release", () => {
    const manifest = composeProductReleaseManifest({
      releaseId: "spine-release-20261114-bbbbbbbbbbbb",
      sourceCommitSha: nextSha,
      environment: "prod",
      selectedTargets: ["marketing", "web"],
      deployedArtifacts: {
        marketing: { versionId: "marketing-v2", sourceCommitSha: nextSha },
        web: { versionId: "web-v2", sourceCommitSha: nextSha },
      },
      previousManifest,
      topology,
      createdAt: "2026-11-14T23:00:00.000Z",
    });
    assert.equal(manifest.artifacts.length, SERVICES.length);
    assert.equal(
      manifest.artifacts.find((item) => item.target === "marketing").disposition,
      "deployed"
    );
    assert.deepEqual(
      manifest.artifacts.find((item) => item.target === "gateway"),
      {
        target: "gateway",
        versionId: "previous-gateway",
        sourceCommitSha: previousSha,
        disposition: "reused",
        rollbackVersionId: "previous-gateway",
      }
    );
    for (const surfaceId of [
      "product-marketing",
      "corporate-marketing",
      "human-workbench",
      "twin-workbench",
      "domain-workbenches",
      "platform-console",
    ]) {
      assert.ok(manifest.surfaces.some((surface) => surface.id === surfaceId));
    }
  });

  test("fails closed when a partial release has no prior immutable artifact", () => {
    assert.throws(
      () =>
        composeProductReleaseManifest({
          releaseId: "spine-release-20261114-bbbbbbbbbbbb",
          sourceCommitSha: nextSha,
          environment: "prod",
          selectedTargets: ["marketing"],
          deployedArtifacts: {
            marketing: { versionId: "marketing-v2", sourceCommitSha: nextSha },
          },
          previousManifest: { artifacts: [] },
          topology,
          createdAt: "2026-11-14T23:00:00.000Z",
        }),
      /Missing immutable artifact evidence/
    );
  });

  test("rejects unknown deployment authorities and unregistered targets", () => {
    assert.match(
      validateProductReleaseTopology({
        ...topology,
        releaseAuthority: "figma",
        surfaces: [
          {
            id: "duplicate",
            owner: "apps/unknown",
            artifactTargets: ["another-repo"],
            entrypoints: ["http://example.test"],
          },
        ],
      }).join("\n"),
      /unexpected release authority|unregistered artifact target|https/
    );
  });
});
