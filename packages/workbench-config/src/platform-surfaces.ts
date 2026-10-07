import type { PlatformSurfaceBinding } from "@spineworkspace/contracts";

/** Declarative Platform surface ownership (runtime resolution in apps/web). */
export const PLATFORM_SURFACE_BY_ID: Record<string, PlatformSurfaceBinding> = {
  "integration-manager": {
    mode: "embedded",
    href: "/platform/integration-manager",
    readinessKey: "workbench-connectors",
  },
  "connector-marketplace": {
    mode: "embedded",
    href: "/platform/connector-marketplace",
    readinessKey: "connected-ecosystem",
  },
  "activation-hub": {
    mode: "embedded",
    href: "/platform/activation-hub",
    readinessKey: "activation-readiness",
  },
  "capability-manager": {
    mode: "embedded",
    href: "/platform/capability-manager",
    readinessKey: "workbench-capabilities",
  },
  "mcp-pool": {
    mode: "embedded",
    href: "/platform/mcp-pool",
    readinessKey: "workbench-mcp-pool",
  },
  "memory-continuity": {
    mode: "embedded",
    href: "/platform/memory-continuity",
    readinessKey: "continuity-runs",
  },
  "ai-models": { mode: "control_plane", controlPlanePath: "/agents" },
  knowledge: { mode: "control_plane", controlPlanePath: "/admin/brain" },
  automation: {
    mode: "planned",
    reason: "Automation runs are not bound to a Workbench BFF in this release.",
  },
  pipelines: {
    mode: "planned",
    reason: "Pipeline orchestration is not bound to a Workbench BFF in this release.",
  },
  governance: { mode: "control_plane", controlPlanePath: "/governance" },
  observability: { mode: "control_plane", controlPlanePath: "/environment" },
};
