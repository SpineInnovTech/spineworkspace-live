import type { DomainWorkbenchDefinition } from "../types.js";
import { csManifest } from "./manifest.js";
import { csViews } from "./views.js";
import { csEntities } from "./entities.js";
import { csKPIs } from "./kpis.js";
import { csSignals } from "./signals.js";
import { csCapabilities } from "./capabilities.js";
import { csTwins, csWorkflows, csRoles } from "./context.js";

export const csWorkbench: DomainWorkbenchDefinition = {
  manifest: csManifest,
  views: csViews,
  entities: csEntities,
  kpis: csKPIs,
  signals: csSignals,
  capabilities: csCapabilities,
  roles: csRoles,
  twins: csTwins,
  workflows: csWorkflows,
};

export {
  csManifest,
  csViews,
  csEntities,
  csKPIs,
  csSignals,
  csCapabilities,
  csTwins,
  csWorkflows,
  csRoles,
};
