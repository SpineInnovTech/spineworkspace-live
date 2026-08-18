import type { DomainWorkbenchDefinition } from "../types.js";
import { knowledgeManagementManifest } from "./manifest.js";
import { knowledgeManagementViews } from "./views.js";
import { knowledgeManagementEntities } from "./entities.js";
import { knowledgeManagementKPIs } from "./kpis.js";
import { knowledgeManagementSignals } from "./signals.js";
import { knowledgeManagementCapabilities } from "./capabilities.js";
import {
  knowledgeManagementTwins,
  knowledgeManagementWorkflows,
  knowledgeManagementRoles,
} from "./context.js";

export const knowledgeManagementWorkbench: DomainWorkbenchDefinition = {
  manifest: knowledgeManagementManifest,
  views: knowledgeManagementViews,
  entities: knowledgeManagementEntities,
  kpis: knowledgeManagementKPIs,
  signals: knowledgeManagementSignals,
  capabilities: knowledgeManagementCapabilities,
  roles: knowledgeManagementRoles,
  twins: knowledgeManagementTwins,
  workflows: knowledgeManagementWorkflows,
};

export {
  knowledgeManagementManifest,
  knowledgeManagementViews,
  knowledgeManagementEntities,
  knowledgeManagementKPIs,
  knowledgeManagementSignals,
  knowledgeManagementCapabilities,
  knowledgeManagementTwins,
  knowledgeManagementWorkflows,
  knowledgeManagementRoles,
};
