import type { DomainWorkbenchDefinition } from "../types.js";
import { engineeringManifest } from "./manifest.js";
import { engineeringViews } from "./views.js";
import { engineeringEntities } from "./entities.js";
import { engineeringKPIs } from "./kpis.js";
import { engineeringSignals } from "./signals.js";
import { engineeringCapabilities } from "./capabilities.js";
import { engineeringTwins, engineeringWorkflows, engineeringRoles } from "./context.js";

export const engineeringWorkbench: DomainWorkbenchDefinition = {
  manifest: engineeringManifest,
  views: engineeringViews,
  entities: engineeringEntities,
  kpis: engineeringKPIs,
  signals: engineeringSignals,
  capabilities: engineeringCapabilities,
  roles: engineeringRoles,
  twins: engineeringTwins,
  workflows: engineeringWorkflows,
};

export {
  engineeringManifest,
  engineeringViews,
  engineeringEntities,
  engineeringKPIs,
  engineeringSignals,
  engineeringCapabilities,
  engineeringTwins,
  engineeringWorkflows,
  engineeringRoles,
};
