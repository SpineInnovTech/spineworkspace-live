/**
 * Configuration Fabric read model.
 *
 * The artifact this parses is produced by `pnpm fabric:compile`
 * (`scripts/fabric-compile.ts`) from the same `compileEffectiveConfig()` output
 * the Gateway can boot from. The console is a consumer: it never recompiles or
 * re-derives a hash. A bundled artifact identifies compiled definitions; it
 * does not prove what a running service loaded or its current readiness.
 *
 * The artifact is external data, so it is parsed defensively. A shape change
 * surfaces as an honest "unavailable" state instead of a half-rendered page.
 */

export type FabricManifestSummary = {
  kind: string;
  id: string;
  version?: string;
  owner?: string;
  extends?: string[];
};

export type FabricLensSummary = {
  label: string;
  projectionId: string;
  hostTemplate: string;
  descopeFlowRef?: string;
};

export type FabricEquivalenceComparison = {
  key: string;
  compiled: string;
  runtimeAuthority: string;
  authoritySource: string;
  equal: boolean;
};

export type FabricCapabilityParityRow = {
  capabilityId: string;
  inBootstrapFabric: boolean;
  inLegacyRegistry: boolean;
  policyRef?: string;
  equal: boolean;
  note?: string;
};

export type FabricLaneArtifact = {
  environment: string;
  provenance: {
    codeSha?: string;
    envConfigSha: string;
    hostDiscoverySha: string;
    effectiveConfigSha: string;
    compilerVersion: string;
    environment: string;
    layers: string[];
    sourceDefinitions: FabricManifestSummary[];
  };
  layers: string[];
  manifests: FabricManifestSummary[];
  lenses: Record<string, FabricLensSummary>;
  deploymentVarNames: string[];
  effectiveSections: string[];
  bootstrap: Record<string, unknown>;
  equivalence: {
    result: "PASS" | "FAIL" | "NOT_EVALUATED";
    note?: string;
    comparisons: FabricEquivalenceComparison[];
  };
  capabilityParity: {
    result: "PASS" | "FAIL";
    registryPath: string;
    rows: FabricCapabilityParityRow[];
  };
};

export type FabricReadModel =
  | { state: "ready"; lane: string; availableLanes: string[]; artifact: FabricLaneArtifact }
  | { state: "unavailable"; notice: string; availableLanes: string[] };

const LANE_ALIASES: Record<string, string> = {
  production: "prod",
  prod: "prod",
  test: "test",
  uat: "uat",
  staging: "staging",
  dev: "dev",
  local: "local",
};

export function normalizeLane(value: string | null | undefined): string {
  const key = (value ?? "").trim().toLowerCase();
  return LANE_ALIASES[key] ?? (key || "test");
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asManifestSummaries(value: unknown): FabricManifestSummary[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const row = asRecord(item);
    const kind = asString(row?.kind);
    const id = asString(row?.id);
    if (!row || !kind || !id) return [];
    return [
      {
        kind,
        id,
        version: asString(row.version) ?? undefined,
        owner: asString(row.owner) ?? undefined,
        extends: asStringArray(row.extends).length > 0 ? asStringArray(row.extends) : undefined,
      },
    ];
  });
}

function asLenses(value: unknown): Record<string, FabricLensSummary> {
  const record = asRecord(value);
  if (!record) return {};
  const lenses: Record<string, FabricLensSummary> = {};
  for (const [key, entry] of Object.entries(record)) {
    const row = asRecord(entry);
    const label = asString(row?.label);
    const projectionId = asString(row?.projectionId);
    const hostTemplate = asString(row?.hostTemplate);
    if (!row || !label || !projectionId || !hostTemplate) continue;
    lenses[key] = {
      label,
      projectionId,
      hostTemplate,
      descopeFlowRef: asString(row.descopeFlowRef) ?? undefined,
    };
  }
  return lenses;
}

function asEquivalence(value: unknown): FabricLaneArtifact["equivalence"] {
  const record = asRecord(value);
  const comparisons = Array.isArray(record?.comparisons)
    ? record.comparisons.flatMap((item) => {
        const row = asRecord(item);
        const key = asString(row?.key);
        if (!row || !key) return [];
        return [
          {
            key,
            compiled: asString(row.compiled) ?? "",
            runtimeAuthority: asString(row.runtimeAuthority) ?? "",
            authoritySource: asString(row.authoritySource) ?? "",
            equal: row.equal === true,
          },
        ];
      })
    : [];
  const result =
    record?.result === "PASS" ? "PASS" : record?.result === "NOT_EVALUATED" ? "NOT_EVALUATED" : "FAIL";
  return { result, note: asString(record?.note) ?? undefined, comparisons };
}

function asCapabilityParity(value: unknown): FabricLaneArtifact["capabilityParity"] {
  const record = asRecord(value);
  const rows = Array.isArray(record?.rows)
    ? record.rows.flatMap((item) => {
        const row = asRecord(item);
        const capabilityId = asString(row?.capabilityId);
        if (!row || !capabilityId) return [];
        return [
          {
            capabilityId,
            inBootstrapFabric: row.inBootstrapFabric === true,
            inLegacyRegistry: row.inLegacyRegistry === true,
            policyRef: asString(row.policyRef) ?? undefined,
            equal: row.equal === true,
            note: asString(row.note) ?? undefined,
          },
        ];
      })
    : [];
  return {
    result: record?.result === "PASS" ? "PASS" : "FAIL",
    registryPath: asString(record?.registryPath) ?? "",
    rows,
  };
}

function asLaneArtifact(value: unknown): FabricLaneArtifact | null {
  const record = asRecord(value);
  const provenance = asRecord(record?.provenance);
  if (!record || !provenance) return null;

  const envConfigSha = asString(provenance.envConfigSha);
  const effectiveConfigSha = asString(provenance.effectiveConfigSha);
  const compilerVersion = asString(provenance.compilerVersion);
  if (!envConfigSha || !effectiveConfigSha || !compilerVersion) return null;

  return {
    environment: asString(record.environment) ?? asString(provenance.environment) ?? "unknown",
    provenance: {
      codeSha: asString(provenance.codeSha) ?? undefined,
      envConfigSha,
      hostDiscoverySha: asString(provenance.hostDiscoverySha) ?? "",
      effectiveConfigSha,
      compilerVersion,
      environment: asString(provenance.environment) ?? "unknown",
      layers: asStringArray(provenance.layers),
      sourceDefinitions: asManifestSummaries(provenance.sourceDefinitions),
    },
    layers: asStringArray(record.layers),
    manifests: asManifestSummaries(record.manifests),
    lenses: asLenses(record.lenses),
    deploymentVarNames: asStringArray(record.deploymentVarNames),
    effectiveSections: asStringArray(record.effectiveSections),
    bootstrap: asRecord(record.bootstrap) ?? {},
    equivalence: asEquivalence(record.equivalence),
    capabilityParity: asCapabilityParity(record.capabilityParity),
  };
}

export function readFabricArtifact(raw: unknown, requestedLane: string): FabricReadModel {
  const root = asRecord(raw);
  const lanes = asRecord(root?.lanes);
  if (!lanes) {
    return {
      state: "unavailable",
      notice:
        "No compiled Configuration Fabric artifact is present. Run `pnpm fabric:compile` to produce one.",
      availableLanes: [],
    };
  }

  const availableLanes = Object.keys(lanes).sort();
  const lane = normalizeLane(requestedLane);
  const artifact = asLaneArtifact(lanes[lane]);

  if (!artifact) {
    return {
      state: "unavailable",
      notice: availableLanes.includes(lane)
        ? `The compiled artifact for the ${lane} lane is malformed and cannot be rendered.`
        : `No compiled artifact exists for the ${lane} lane. Compiled lanes: ${
            availableLanes.join(", ") || "none"
          }.`,
      availableLanes,
    };
  }

  return { state: "ready", lane, availableLanes, artifact };
}

export function groupManifestsByKind(
  manifests: FabricManifestSummary[]
): Array<{ kind: string; entries: FabricManifestSummary[] }> {
  const byKind = new Map<string, FabricManifestSummary[]>();
  for (const manifest of manifests) {
    const bucket = byKind.get(manifest.kind);
    if (bucket) bucket.push(manifest);
    else byKind.set(manifest.kind, [manifest]);
  }
  return [...byKind.entries()]
    .map(([kind, entries]) => ({
      kind,
      entries: [...entries].sort((a, b) => a.id.localeCompare(b.id)),
    }))
    .sort((a, b) => a.kind.localeCompare(b.kind));
}

export function shortSha(sha: string | undefined, length = 12): string {
  if (!sha) return "—";
  return sha.length > length ? `${sha.slice(0, length)}…` : sha;
}
