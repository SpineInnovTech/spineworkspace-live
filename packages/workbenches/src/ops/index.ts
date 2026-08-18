import type { DomainWorkbenchDefinition } from "../types.js";
import { opsManifest } from "./manifest.js";
import { opsViews } from "./views.js";
import { opsEntities } from "./entities.js";
import { opsKPIs } from "./kpis.js";
import { opsSignals } from "./signals.js";
import { opsCapabilities } from "./capabilities.js";
import { opsTwins, opsWorkflows, opsRoles } from "./context.js";

export const opsWorkbench: DomainWorkbenchDefinition = {
  manifest: opsManifest,
  views: opsViews,
  entities: opsEntities,
  kpis: opsKPIs,
  signals: opsSignals,
  capabilities: opsCapabilities,
  roles: opsRoles,
  twins: opsTwins,
  workflows: opsWorkflows,
};

export {
  opsManifest,
  opsViews,
  opsEntities,
  opsKPIs,
  opsSignals,
  opsCapabilities,
  opsTwins,
  opsWorkflows,
  opsRoles,
};
