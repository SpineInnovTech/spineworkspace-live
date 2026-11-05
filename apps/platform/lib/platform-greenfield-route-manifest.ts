export type PlatformSurfaceRole = "customer" | "operator" | "shared";

export type PlatformRouteManifestItem = {
  id: string;
  label: string;
  path: string;
  role: PlatformSurfaceRole;
  archetype: string;
  description: string;
};

export const platformGreenfieldRouteManifest = [
  {
    id: "platform-board",
    label: "Platform Board",
    path: "/board",
    role: "customer",
    archetype: "Customer board",
    description: "Customer view of readiness, work, evidence, and verified outcomes.",
  },
  {
    id: "ai-home",
    label: "AI Home",
    path: "/ai-home",
    role: "shared",
    archetype: "Twin workbench",
    description: "Intent, evidence, unknowns, Work, proposals, approvals, execution, and continuity.",
  },
  {
    id: "work",
    label: "Work & Outcomes",
    path: "/work",
    role: "shared",
    archetype: "Work queue",
    description: "Work state, proposal diffs, approval gates, execution traces, and verified outcomes.",
  },
  {
    id: "configuration-fabric",
    label: "Configuration Fabric",
    path: "/configuration-fabric",
    role: "shared",
    archetype: "Configuration lifecycle",
    description: "YAML assembly, validation, overlays, compile, versioning, activation, and observed readiness.",
  },
  {
    id: "one-auth",
    label: "One Auth / One Access",
    path: "/one-auth",
    role: "shared",
    archetype: "Access flow",
    description: "The only sign-in, plus context selection, invitations, consent, grants, and revocation.",
  },
  {
    id: "activation-hub",
    label: "Activation Hub",
    path: "/activation-hub",
    role: "shared",
    archetype: "Activation workflow",
    description: "Discovery proposals, consent tasks, grant requests, binding readiness, and source probes.",
  },
  {
    id: "integrations",
    label: "Integration Manager",
    path: "/integrations",
    role: "shared",
    archetype: "Operational table",
    description: "Connectors, auth bindings, capability routes, freshness, source read-back, and diagnostics.",
  },
  {
    id: "memory",
    label: "Memory & Continuity",
    path: "/memory",
    role: "shared",
    archetype: "Ownership ledger",
    description: "User, organizational, and agentic memory by classification, audience, review, and promotion path.",
  },
  {
    id: "developers",
    label: "Developer Portal",
    path: "/developers",
    role: "shared",
    archetype: "Published contract",
    description: "Discovery contract routes for platform, packages, services, endpoints, and OpenAPI.",
  },
  {
    id: "platform-console",
    label: "Platform Console",
    path: "/console",
    role: "operator",
    archetype: "Operator cockpit",
    description: "Separately authorized operator view for runtime health, incidents, traces, and policy diagnostics.",
  },
] satisfies PlatformRouteManifestItem[];

export const platformPageArchetypes = [
  "Customer board",
  "Twin workbench",
  "Work queue",
  "Configuration lifecycle",
  "Access flow",
  "Operator cockpit",
] as const;

export const oneIngressStages = [
  "admission",
  "sync",
  "normalization",
  "provenance",
  "deduplication",
  "quarantine",
  "canonical-writer handoff",
] as const;
