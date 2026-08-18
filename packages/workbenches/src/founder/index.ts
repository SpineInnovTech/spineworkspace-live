import type { DomainWorkbenchDefinition } from "../types.js";
import { founderManifest } from "./manifest.js";
import { founderViews } from "./views.js";
import { founderEntities } from "./entities.js";
import { founderKPIs } from "./kpis.js";
import { founderSignals } from "./signals.js";
import { founderCapabilities } from "./capabilities.js";
import { founderTwins, founderWorkflows, founderRoles } from "./context.js";

export const founderWorkbench: DomainWorkbenchDefinition = {
  manifest: founderManifest,
  views: founderViews,
  entities: founderEntities,
  kpis: founderKPIs,
  signals: founderSignals,
  capabilities: founderCapabilities,
  roles: founderRoles,
  twins: founderTwins,
  workflows: founderWorkflows,
};

export {
  founderManifest,
  founderViews,
  founderEntities,
  founderKPIs,
  founderSignals,
  founderCapabilities,
  founderTwins,
  founderWorkflows,
  founderRoles,
};
