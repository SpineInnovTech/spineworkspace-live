import type { DomainWorkbenchDefinition } from "../types.js";
import { supportManifest } from "./manifest.js";
import { supportViews } from "./views.js";
import { supportEntities } from "./entities.js";
import { supportKPIs } from "./kpis.js";
import { supportSignals } from "./signals.js";
import { supportCapabilities } from "./capabilities.js";
import { supportTwins, supportWorkflows, supportRoles } from "./context.js";

export const supportWorkbench: DomainWorkbenchDefinition = {
  manifest: supportManifest,
  views: supportViews,
  entities: supportEntities,
  kpis: supportKPIs,
  signals: supportSignals,
  capabilities: supportCapabilities,
  roles: supportRoles,
  twins: supportTwins,
  workflows: supportWorkflows,
};

export {
  supportManifest,
  supportViews,
  supportEntities,
  supportKPIs,
  supportSignals,
  supportCapabilities,
  supportTwins,
  supportWorkflows,
  supportRoles,
};
