import type { DomainWorkbenchDefinition } from "../types.js";
import { accountSuccessManifest } from "./manifest.js";
import { accountSuccessViews } from "./views.js";
import { accountSuccessEntities } from "./entities.js";
import { accountSuccessKPIs } from "./kpis.js";
import { accountSuccessSignals } from "./signals.js";
import { accountSuccessCapabilities } from "./capabilities.js";
import { accountSuccessTwins, accountSuccessWorkflows, accountSuccessRoles } from "./context.js";

export const accountSuccessWorkbench: DomainWorkbenchDefinition = {
  manifest: accountSuccessManifest,
  views: accountSuccessViews,
  entities: accountSuccessEntities,
  kpis: accountSuccessKPIs,
  signals: accountSuccessSignals,
  capabilities: accountSuccessCapabilities,
  roles: accountSuccessRoles,
  twins: accountSuccessTwins,
  workflows: accountSuccessWorkflows,
};

export {
  accountSuccessManifest,
  accountSuccessViews,
  accountSuccessEntities,
  accountSuccessKPIs,
  accountSuccessSignals,
  accountSuccessCapabilities,
  accountSuccessTwins,
  accountSuccessWorkflows,
  accountSuccessRoles,
};
