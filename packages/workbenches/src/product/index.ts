import type { DomainWorkbenchDefinition } from "../types.js";
import { productManifest } from "./manifest.js";
import { productViews } from "./views.js";
import { productEntities } from "./entities.js";
import { productKPIs } from "./kpis.js";
import { productSignals } from "./signals.js";
import { productCapabilities } from "./capabilities.js";
import { productTwins, productWorkflows, productRoles } from "./context.js";

export const productWorkbench: DomainWorkbenchDefinition = {
  manifest: productManifest,
  views: productViews,
  entities: productEntities,
  kpis: productKPIs,
  signals: productSignals,
  capabilities: productCapabilities,
  roles: productRoles,
  twins: productTwins,
  workflows: productWorkflows,
};

export {
  productManifest,
  productViews,
  productEntities,
  productKPIs,
  productSignals,
  productCapabilities,
  productTwins,
  productWorkflows,
  productRoles,
};
