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
    const product = topology.surfaces.find((surface) => surface.id === "product-marketing");
    assert.deepEqual(product.artifactTargets, ["marketing"]);
    assert.equal(
      topology.knownGaps.some((gap) => gap.id === "platform-control-board"),
      true
    );
  });

  test("records the company site as external: spinemarketing deploys it, this repository does not", () => {
    assert.equal(
      topology.surfaces.some((surface) => surface.id === "corporate-marketing"),
      false
    );
    const corporate = topology.externalSurfaces.find(
      (surface) => surface.id === "corporate-marketing"
    );
    assert.equal(corporate.repository, "SpineInnovTech/spinemarketing");
    assert.match(corporate.deployment, /spineinnovtech-marketing/);
    assert.ok(corporate.entrypoints.includes("https://spineinnovtech.com"));
    for (const surface of topology.surfaces)
      for (const entrypoint of surface.entrypoints)
        assert.doesNotMatch(new URL(entrypoint).host, /spineinnovtech/);
  });

  test("rejects a release surface that claims an externally owned entrypoint", () => {
    const errors = validateProductReleaseTopology({
      ...topology,
      surfaces: [
        ...topology.surfaces,
        {
          id: "corporate-from-here",
          owner: "apps/marketing",
          artifactTargets: ["marketing"],
          entrypoints: ["https://spineinnovtech.com"],
        },
      ],
    }).join("\n");
    assert.match(errors, /belongs to external surface corporate-marketing/);
    assert.match(
      validateProductReleaseTopology({
        ...topology,
        externalSurfaces: [
          {
            id: "self",
            repository: topology.repository,
            deployment: "here",
            artifactTargets: ["marketing"],
            entrypoints: ["https://example.test"],
          },
        ],
      }).join("\n"),
      /must name another repository/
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
      "human-workbench",
      "twin-workbench",
      "domain-workbenches",
    ]) {
      assert.ok(manifest.surfaces.some((surface) => surface.id === surfaceId));
    }
    assert.deepEqual(
      manifest.externalSurfaces.map((surface) => [surface.id, surface.repository]),
      [
        ["corporate-marketing", "SpineInnovTech/spinemarketing"],
        ["platform-console", "NirmalPrinceJ/archive-to-app-bridge-85"],
        ["account-success-workbench", "NirmalPrinceJ/account-success"],
      ]
    );
    assert.equal(manifest.surfaces.some((surface) => surface.id === "platform-console"), false);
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
