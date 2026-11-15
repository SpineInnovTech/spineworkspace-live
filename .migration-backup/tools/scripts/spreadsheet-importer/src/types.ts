export interface RoleIndexEntry {
  roleName: string;
  roleKey: string;
  canonicalRoleId: string;
  department: string;
  personas: string[];
  primaryEntity: string;
  entityCount: number;
  connectorCategories: string[];
  workbookFile: string;
  status: string;
}

export interface ViewRegistryEntry {
  viewId: string;
  roleDepartment: string;
  roleKey: string;
  section: string;
  uiPattern: string;
  priority: string;
  primaryRecords: string[];
  acceptedAnchorKeys: string[];
  tenantRoute: string;
  contextScope: string;
  freshness: string;
  editModel: string;
  twinTrigger: string;
  universalLinks: string[];
  crossRoleLinks: number | null;
  returnBehavior: string;
  projectionId: string;
  status: string;
}

export interface RoleEntityCoverageEntry {
  roleKey: string;
  canonicalRoleId: string;
  department: string;
  entity: string;
  flow: string;
  primaryEntity: string;
  isPrimary: boolean;
  connectorCategories: string[];
}

export interface CanonicalLayerEntry {
  layer: string;
  responsibility: string;
  plane: string;
}

export interface FrontendBackendChainEntry {
  userUiEvent: string;
  canonicalBackendPath: string;
  mode: string;
}

export interface UIPrimitiveEntry {
  primitive: string;
  purpose: string;
  backendOwner: string;
  crudInteraction: string;
}
