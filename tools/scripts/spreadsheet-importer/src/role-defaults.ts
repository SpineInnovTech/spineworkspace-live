import type { RoleConfig, RoleId } from "@spineworkspace/workbench-config";
import {
  founderConfig,
  customerSuccessConfig,
  salesConfig,
  supportConfig,
  projectManagementConfig,
  marketingConfig,
  businessOperationsConfig,
  technologyConfig,
  humanResourcesConfig,
  financeConfig,
  legalConfig,
  personalConfig,
} from "@spineworkspace/workbench-config";

export { type RoleConfig, type RoleId };

export const defaultRoleConfigs: Record<RoleId, RoleConfig> = {
  founder: founderConfig,
  "customer-success": customerSuccessConfig,
  sales: salesConfig,
  support: supportConfig,
  "project-management": projectManagementConfig,
  marketing: marketingConfig,
  "business-operations": businessOperationsConfig,
  technology: technologyConfig,
  "human-resources": humanResourcesConfig,
  finance: financeConfig,
  legal: legalConfig,
  personal: personalConfig,
};
