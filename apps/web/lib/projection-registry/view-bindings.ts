import { isDonorRuntimeAdapterId, type DonorRuntimeAdapterId } from "./adapter-contract";
import { getProjection } from "./registry";
import type { ProjectionId, ViewKind } from "./types";

export type DonorMigrationDecision = "Keep" | "Merge" | "Adapt";
export type ContextualActionPlacement =
  | "section"
  | "record"
  | "selection"
  | "signal"
  | "canvas"
  | "proposal";

export interface DonorRuntimeBinding {
  projectionId: ProjectionId;
  host: string;
  viewId: string;
  viewKind: ViewKind;
  viewEntity: string;
  entityKinds: readonly string[];
  donor: {
    repository: string;
    commit: string;
    sourcePath: string;
    sourceExport: string;
  };
  decision: DonorMigrationDecision;
  rationale: string;
  receivingAdapter: DonorRuntimeAdapterId;
  readQuery: string;
  governedCommands: readonly string[];
  capabilityIds: readonly string[];
  canvasBlockIds: readonly string[];
  contextualActionPlacements: readonly ContextualActionPlacement[];
  acceptanceTest: string;
}

export interface ExpectedDonorRuntimeBinding {
  projectionId: ProjectionId;
  viewId: string;
  host?: string;
  viewKind?: ViewKind;
  viewEntity?: string;
}

/**
 * This is an explicit acceptance list, not a projection-manifest expansion.
 * Other Sales views remain visible in the registry but fail closed until a
 * donor-semantic adapter receives its own reviewed migration commit.
 */
export const REVIEWED_SALES_VIEW_IDS = ["pipeline"] as const;

export const SALES_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "pipeline",
    viewKind: "board",
    viewEntity: "opportunity",
    entityKinds: ["opportunity"],
    donor: {
      repository: "integratewise/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "PipelineKanban",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor stage board into an evidence-aware pipeline over authorized Spine opportunities only.",
    receivingAdapter: "sales.pipeline",
    readQuery: "projection.sales.pipeline",
    governedCommands: ["sales.opportunity.propose-stage-update"],
    capabilityIds: ["sales.pipeline.read", "sales.opportunity.stage.propose"],
    canvasBlockIds: ["sales.pipeline.board", "sales.pipeline.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.pipeline.authorized-kanban",
  },
] as const;

export function donorRuntimeBindingKey(binding: ExpectedDonorRuntimeBinding): string {
  return `${binding.projectionId}/${binding.viewId}`;
}

function requireNonEmptyStrings(values: readonly string[], field: string, key: string): void {
  if (values.length === 0 || values.some((value) => value.trim().length === 0)) {
    throw new Error(`${key} requires non-empty ${field}`);
  }
}

function validateDonorRuntimeBinding(binding: DonorRuntimeBinding): void {
  const key = donorRuntimeBindingKey(binding);
  if (!/^[0-9a-f]{40}$/.test(binding.donor.commit)) {
    throw new Error(`${key} donor commit must be an exact lowercase 40-character commit SHA`);
  }
  for (const [field, value] of [
    ["host", binding.host],
    ["view entity", binding.viewEntity],
    ["donor repository", binding.donor.repository],
    ["donor source path", binding.donor.sourcePath],
    ["donor source export", binding.donor.sourceExport],
    ["rationale", binding.rationale],
    ["read query", binding.readQuery],
    ["acceptance test", binding.acceptanceTest],
  ] as const) {
    if (value.trim().length === 0) throw new Error(`${key} requires ${field}`);
  }
  requireNonEmptyStrings(binding.entityKinds, "entity kinds", key);
  requireNonEmptyStrings(binding.governedCommands, "governed commands", key);
  requireNonEmptyStrings(binding.capabilityIds, "capability ids", key);
  requireNonEmptyStrings(binding.canvasBlockIds, "canvas block ids", key);
  requireNonEmptyStrings(binding.contextualActionPlacements, "contextual action placements", key);
  if (!binding.entityKinds.includes(binding.viewEntity)) {
    throw new Error(`${key} entity kinds must include its canonical view entity`);
  }
  if (!isDonorRuntimeAdapterId(binding.receivingAdapter)) {
    throw new Error(`${key} references an unknown receiving adapter`);
  }
  if (!binding.readQuery.startsWith(`projection.${binding.projectionId}.`)) {
    throw new Error(`${key} read query must remain inside its canonical projection`);
  }
}

export function compileDonorRuntimeBindings(
  bindings: readonly DonorRuntimeBinding[],
  expected: readonly ExpectedDonorRuntimeBinding[]
): ReadonlyMap<string, DonorRuntimeBinding> {
  const compiled = new Map<string, DonorRuntimeBinding>();
  for (const binding of bindings) {
    validateDonorRuntimeBinding(binding);
    const key = donorRuntimeBindingKey(binding);
    if (compiled.has(key)) throw new Error(`Duplicate donor runtime binding: ${key}`);
    compiled.set(key, binding);
  }

  const expectedKeys = new Set(expected.map(donorRuntimeBindingKey));
  for (const key of compiled.keys()) {
    if (!expectedKeys.has(key)) throw new Error(`Extra donor runtime binding: ${key}`);
  }
  for (const key of expectedKeys) {
    if (!compiled.has(key)) throw new Error(`Missing donor runtime binding: ${key}`);
  }
  for (const expectation of expected) {
    const key = donorRuntimeBindingKey(expectation);
    const binding = compiled.get(key);
    if (!binding) continue;
    if (expectation.host && binding.host !== expectation.host) {
      throw new Error(`${key} binding host does not match the canonical projection`);
    }
    if (expectation.viewKind && binding.viewKind !== expectation.viewKind) {
      throw new Error(`${key} binding kind does not match the canonical view`);
    }
    if (expectation.viewEntity && binding.viewEntity !== expectation.viewEntity) {
      throw new Error(`${key} binding entity does not match the canonical view`);
    }
  }
  return compiled;
}

const salesManifest = getProjection("sales");
const reviewedSalesViews = REVIEWED_SALES_VIEW_IDS.map((viewId) => {
  const view = salesManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Sales view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "sales" as const,
    viewId,
    host: `${salesManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const SALES_BINDING_MAP = compileDonorRuntimeBindings(
  SALES_DONOR_RUNTIME_BINDINGS,
  reviewedSalesViews
);

export function getDonorRuntimeBinding(
  projectionId: string,
  viewId: string
): DonorRuntimeBinding | null {
  return SALES_BINDING_MAP.get(`${projectionId}/${viewId}`) ?? null;
}
