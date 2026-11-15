import type { DomainWorkbenchDefinition } from "../types.js";
import { technicalAccountSuccessManifest } from "./manifest.js";
import { technicalAccountSuccessViews } from "./views.js";
import { technicalAccountSuccessEntities } from "./entities.js";
import { technicalAccountSuccessKPIs } from "./kpis.js";
import { technicalAccountSuccessSignals } from "./signals.js";
import { technicalAccountSuccessCapabilities } from "./capabilities.js";
import {
  technicalAccountSuccessTwins,
  technicalAccountSuccessWorkflows,
  technicalAccountSuccessRoles,
} from "./context.js";

export const technicalAccountSuccessWorkbench: DomainWorkbenchDefinition = {
  manifest: technicalAccountSuccessManifest,
  views: technicalAccountSuccessViews,
  entities: technicalAccountSuccessEntities,
  kpis: technicalAccountSuccessKPIs,
  signals: technicalAccountSuccessSignals,
  capabilities: technicalAccountSuccessCapabilities,
  roles: technicalAccountSuccessRoles,
  twins: technicalAccountSuccessTwins,
  workflows: technicalAccountSuccessWorkflows,
};

export {
  technicalAccountSuccessManifest,
  technicalAccountSuccessViews,
  technicalAccountSuccessEntities,
  technicalAccountSuccessKPIs,
  technicalAccountSuccessSignals,
  technicalAccountSuccessCapabilities,
  technicalAccountSuccessTwins,
  technicalAccountSuccessWorkflows,
  technicalAccountSuccessRoles,
};
