import type { DomainWorkbenchDefinition } from "../types.js";
import { salesManifest } from "./manifest.js";
import { salesViews } from "./views.js";
import { salesEntities } from "./entities.js";
import { salesKPIs } from "./kpis.js";
import { salesSignals } from "./signals.js";
import { salesCapabilities } from "./capabilities.js";
import { salesTwins, salesWorkflows, salesRoles } from "./context.js";

export const salesWorkbench: DomainWorkbenchDefinition = {
  manifest: salesManifest,
  views: salesViews,
  entities: salesEntities,
  kpis: salesKPIs,
  signals: salesSignals,
  capabilities: salesCapabilities,
  roles: salesRoles,
  twins: salesTwins,
  workflows: salesWorkflows,
};

export {
  salesManifest,
  salesViews,
  salesEntities,
  salesKPIs,
  salesSignals,
  salesCapabilities,
  salesTwins,
  salesWorkflows,
  salesRoles,
};
