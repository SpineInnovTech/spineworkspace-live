import type { DomainWorkbenchDefinition } from "../types.js";
import { financeManifest } from "./manifest.js";
import { financeViews } from "./views.js";
import { financeEntities } from "./entities.js";
import { financeKPIs } from "./kpis.js";
import { financeSignals } from "./signals.js";
import { financeCapabilities } from "./capabilities.js";
import { financeTwins, financeWorkflows, financeRoles } from "./context.js";

export const financeWorkbench: DomainWorkbenchDefinition = {
  manifest: financeManifest,
  views: financeViews,
  entities: financeEntities,
  kpis: financeKPIs,
  signals: financeSignals,
  capabilities: financeCapabilities,
  roles: financeRoles,
  twins: financeTwins,
  workflows: financeWorkflows,
};

export {
  financeManifest,
  financeViews,
  financeEntities,
  financeKPIs,
  financeSignals,
  financeCapabilities,
  financeTwins,
  financeWorkflows,
  financeRoles,
};
