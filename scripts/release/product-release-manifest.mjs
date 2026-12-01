import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SERVICES } from "./circleci-release-plan.mjs";

const SHA = /^[0-9a-f]{40}$/;
const RELEASE_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;

export function loadProductReleaseTopology(root = process.cwd(), read = readFileSync) {
  return JSON.parse(
    read(resolve(root, "config/deployments/product-release-topology.json"), "utf8")
  );
}

export function validateProductReleaseTopology(topology) {
  const errors = [];
  if (topology?.schema !== "spineworkspace/product-release-topology/v1")
    errors.push("unsupported topology schema");
  if (topology?.repository !== "SpineInnovTech/spineworkspace-live")
    errors.push("unexpected source repository");
  if (topology?.releaseAuthority !== "cloudflare-workers-builds")
    errors.push("unexpected release authority");
  if (!Array.isArray(topology?.surfaces) || !topology.surfaces.length)
    errors.push("surfaces required");

  const ids = new Set();
  const externalEntrypoints = new Map();
  // A surface another repository deploys is recorded, never released from here:
  // it names that repository and owns its entrypoints (ADR-2026-11-16-06).
  const externalSurfaces = topology?.externalSurfaces ?? [];
  if (!Array.isArray(externalSurfaces)) errors.push("externalSurfaces must be a list");
  for (const surface of Array.isArray(externalSurfaces) ? externalSurfaces : []) {
    if (
      typeof surface?.id !== "string" ||
      typeof surface?.repository !== "string" ||
      typeof surface?.deployment !== "string" ||
      !Array.isArray(surface?.entrypoints) ||
      !surface.entrypoints.length
    ) {
      errors.push("invalid external surface");
      continue;
    }
    if (ids.has(surface.id)) errors.push(`duplicate surface: ${surface.id}`);
    ids.add(surface.id);
    if (surface.repository === topology?.repository)
      errors.push(`${surface.id}: an external surface must name another repository`);
    if (surface.artifactTargets !== undefined || surface.owner !== undefined)
      errors.push(`${surface.id}: an external surface has no owner or artifact targets here`);
    for (const entrypoint of surface.entrypoints) {
      try {
        const url = new URL(entrypoint);
        if (url.protocol !== "https:") errors.push(`${surface.id}: entrypoint must use https`);
        externalEntrypoints.set(url.host, surface.id);
      } catch {
        errors.push(`${surface.id}: invalid entrypoint`);
      }
    }
  }

  for (const surface of topology?.surfaces ?? []) {
    if (
      typeof surface?.id !== "string" ||
      typeof surface?.owner !== "string" ||
      !Array.isArray(surface?.artifactTargets) ||
      !surface.artifactTargets.length ||
      !Array.isArray(surface?.entrypoints) ||
      !surface.entrypoints.length
    ) {
      errors.push("invalid logical surface");
      continue;
    }
    if (ids.has(surface.id)) errors.push(`duplicate surface: ${surface.id}`);
    ids.add(surface.id);
    for (const target of surface.artifactTargets) {
      if (!SERVICES.includes(target))
        errors.push(`${surface.id}: unregistered artifact target ${target}`);
    }
    for (const entrypoint of surface.entrypoints) {
      try {
        const url = new URL(entrypoint);
        if (url.protocol !== "https:") errors.push(`${surface.id}: entrypoint must use https`);
        if (externalEntrypoints.has(url.host))
          errors.push(
            `${surface.id}: entrypoint ${url.host} belongs to external surface ${externalEntrypoints.get(url.host)}`
          );
      } catch {
        errors.push(`${surface.id}: invalid entrypoint`);
      }
    }
  }
  return errors;
}

export function topologyDigest(topology) {
  const errors = validateProductReleaseTopology(topology);
  if (errors.length) throw new Error(`Invalid product release topology:\n${errors.join("\n")}`);
  return createHash("sha256").update(JSON.stringify(topology)).digest("hex");
}

function artifact(value, target) {
  if (
    !value ||
    typeof value.versionId !== "string" ||
    !value.versionId.trim() ||
    !SHA.test(value.sourceCommitSha ?? "")
  ) {
    throw new Error(`Missing immutable artifact evidence: ${target}`);
  }
  return {
    target,
    versionId: value.versionId,
    sourceCommitSha: value.sourceCommitSha,
  };
}

/**
 * Compose one product release from newly deployed and previously active
 * immutable artifacts. Unchanged targets remain explicit with disposition
 * `reused`; a partial release can never erase them from the product baseline.
 */
export function composeProductReleaseManifest({
  releaseId,
  sourceCommitSha,
  environment,
  selectedTargets,
  deployedArtifacts,
  previousManifest,
  topology,
  createdAt,
}) {
  if (!RELEASE_ID.test(releaseId ?? "")) throw new Error("Invalid release identifier");
  if (!SHA.test(sourceCommitSha ?? "")) throw new Error("Expected immutable source commit SHA");
  if (!["test", "prod"].includes(environment)) throw new Error("Expected test or prod environment");
  if (
    !Array.isArray(selectedTargets) ||
    new Set(selectedTargets).size !== selectedTargets.length ||
    selectedTargets.some((target) => !SERVICES.includes(target))
  ) {
    throw new Error("Invalid selected release targets");
  }
  const topologyHash = topologyDigest(topology);
  const previous = new Map((previousManifest?.artifacts ?? []).map((item) => [item.target, item]));
  const selected = new Set(selectedTargets);
  const artifacts = SERVICES.map((target) => {
    const next = selected.has(target)
      ? artifact(deployedArtifacts?.[target], target)
      : artifact(previous.get(target), target);
    return {
      ...next,
      disposition: selected.has(target) ? "deployed" : "reused",
      rollbackVersionId: previous.get(target)?.versionId ?? null,
    };
  });
  const byTarget = new Map(artifacts.map((item) => [item.target, item]));
  const surfaces = topology.surfaces.map((surface) => ({
    id: surface.id,
    owner: surface.owner,
    entrypoints: surface.entrypoints,
    routeEvidence: surface.routeEvidence ?? "declared",
    artifacts: surface.artifactTargets.map((target) => {
      const resolved = byTarget.get(target);
      if (!resolved) throw new Error(`Surface artifact unavailable: ${surface.id}`);
      return {
        target,
        versionId: resolved.versionId,
        sourceCommitSha: resolved.sourceCommitSha,
      };
    }),
  }));

  return {
    schema: "spineworkspace/product-release-manifest/v1",
    releaseId,
    repository: topology.repository,
    releaseAuthority: topology.releaseAuthority,
    sourceCommitSha,
    environment,
    createdAt,
    topologySha256: topologyHash,
    selectedTargets,
    artifacts,
    surfaces,
    externalSurfaces: (topology.externalSurfaces ?? []).map((surface) => ({
      id: surface.id,
      repository: surface.repository,
      deployment: surface.deployment,
      entrypoints: surface.entrypoints,
    })),
    knownGaps: topology.knownGaps ?? [],
  };
}

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath)
    throw new Error("Usage: product-release-manifest.mjs <input.json> <output.json>");
  const input = JSON.parse(readFileSync(inputPath, "utf8"));
  const manifest = composeProductReleaseManifest({
    ...input,
    topology: loadProductReleaseTopology(),
  });
  writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
