/**
 * Domain-accelerator conformance.
 *
 * An accelerator is complete when it can tell the Projection Engine what the
 * domain means, how people work in it, what may become memory, how context is
 * assembled, which capabilities apply, and how Twin should behave — not merely
 * which tools it supports.
 *
 * This reports conformance; it does not enforce it. Packs are brought up to the
 * contract incrementally, and a partial pack is still usable.
 */

import type { AcceleratorManifest } from "./types";

export interface ConformanceGap {
  dimension: string;
  present: boolean;
  /** Why the Workbench is weaker without it. */
  consequence: string;
}

export interface ConformanceReport {
  id: string;
  name: string;
  /** Dimensions satisfied out of those assessed. */
  score: number;
  total: number;
  gaps: ConformanceGap[];
}

const DIMENSIONS: Array<{
  dimension: string;
  has: (m: AcceleratorManifest) => boolean;
  consequence: string;
}> = [
  {
    dimension: "domain_ontology",
    has: (m) => (m.entity_models?.length ?? 0) > 0,
    consequence: "No canonical entities; the domain cannot be projected.",
  },
  {
    dimension: "terminology",
    has: (m) => Object.keys(m.terminology ?? {}).length > 0,
    consequence: "Surfaces use platform vocabulary instead of the domain's.",
  },
  {
    dimension: "work_types",
    has: (m) => (m.work_types?.length ?? 0) > 0,
    consequence: "The Work Navigator cannot generate work from the projection.",
  },
  {
    dimension: "role_projections",
    has: (m) => (m.roles_supported?.length ?? 0) > 0 && Object.keys(m.views ?? {}).length > 0,
    consequence: "Every role sees the same view; the projection is not role-aware.",
  },
  {
    dimension: "context_assembly",
    has: (m) => (m.context_assembly?.length ?? 0) > 0,
    consequence: "Active context is unbounded or hand-assembled per request.",
  },
  {
    dimension: "memory_classifications",
    has: (m) => (m.memory_classifications?.length ?? 0) > 0,
    consequence: "Nothing declares what may be promoted to organizational memory.",
  },
  {
    dimension: "signals",
    has: (m) => (m.signals?.length ?? 0) > 0,
    consequence: "No material change can surface proactively.",
  },
  {
    dimension: "governance_policies",
    has: (m) => Object.keys(m.policies ?? {}).length > 0,
    consequence: "Approval posture falls back to platform defaults.",
  },
  {
    dimension: "capability_mappings",
    has: (m) => Object.keys(m.capability_mappings ?? {}).length > 0,
    consequence: "Capabilities are not offered in the work context.",
  },
  {
    dimension: "connector_bundle",
    has: (m) => (m.tools_supported?.length ?? 0) > 0,
    consequence: "No recommended sources; the domain starts empty.",
  },
  {
    dimension: "acceptance_scenarios",
    has: (m) => (m.acceptance?.length ?? 0) > 0,
    consequence: "Completeness cannot be demonstrated or regression-tested.",
  },
  {
    dimension: "twin_instructions",
    has: (m) => Boolean(m.twin?.guidance),
    consequence: "Twin reasons without domain framing or evidence requirements.",
  },
];

export function assessAccelerator(manifest: AcceleratorManifest): ConformanceReport {
  const gaps = DIMENSIONS.map(({ dimension, has, consequence }) => ({
    dimension,
    present: has(manifest),
    consequence,
  }));
  return {
    id: manifest.id,
    name: manifest.name,
    score: gaps.filter((g) => g.present).length,
    total: gaps.length,
    gaps: gaps.filter((g) => !g.present),
  };
}

export function assessAll(manifests: AcceleratorManifest[]): ConformanceReport[] {
  return manifests.map(assessAccelerator).sort((a, b) => a.score - b.score);
}
