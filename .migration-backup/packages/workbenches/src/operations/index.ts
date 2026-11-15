import type { DomainWorkbenchDefinition } from "../types.js";
import { operationsManifest } from "./manifest.js";
import { operationsViews } from "./views.js";
import { operationsEntities } from "./entities.js";
import { operationsKPIs } from "./kpis.js";
import { operationsSignals } from "./signals.js";
import { operationsCapabilities } from "./capabilities.js";
import { operationsTwins, operationsWorkflows, operationsRoles } from "./context.js";

export const operationsWorkbench: DomainWorkbenchDefinition = {
  manifest: operationsManifest,
  views: operationsViews,
  entities: operationsEntities,
  kpis: operationsKPIs,
  signals: operationsSignals,
  capabilities: operationsCapabilities,
  roles: operationsRoles,
  twins: operationsTwins,
  workflows: operationsWorkflows,
};

export {
  operationsManifest,
  operationsViews,
  operationsEntities,
  operationsKPIs,
  operationsSignals,
  operationsCapabilities,
  operationsTwins,
  operationsWorkflows,
  operationsRoles,
};
