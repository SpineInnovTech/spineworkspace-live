// Work Router data types - completely isolated from existing codebase

export type Industry = "saas" | "healthcare" | "fintech" | "other";
export type Department =
  | "engineering"
  | "sales"
  | "marketing"
  | "operations"
  | "finance"
  | "cs"
  | "product"
  | "revops"
  | "support"
  | "hr"
  | "legal"
  | "leadership";
export type Role =
  | "founder"
  | "sales-rep"
  | "sales-manager"
  | "revops"
  | "cs-manager"
  | "support"
  | "marketing"
  | "finance"
  | "operations"
  | "product"
  | "engineering"
  | "hr"
  | "legal"
  | "admin";
export type CapabilityType = "connector" | "plugin" | "mcp" | "agent" | "ai" | "native";
export type Environment =
  | "development"
  | "customer-zero"
  | "preview"
  | "staging"
  | "production"
  | "tenant";
export type CapabilityId = string;

// User profile - persisted during onboarding
export interface UserProfile {
  id: string;
  userId: string;
  tenantId: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
  industry: Industry;
  onboardedAt: string;
  createdAt: string;
  updatedAt: string;
}

// Tenant with branding and landing config
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  industry: Industry;
  environment: Environment;
  branding?: {
    logoUrl?: string;
    primaryColor?: string;
    backgroundColor?: string;
    tagline?: string;
  };
  landing?: {
    headline?: string;
    subhead?: string;
    featuredPluginIds?: string[];
    featuredAgentIds?: string[];
  };
  customDomain?: string;
  status: "active" | "suspended" | "provisioning";
  createdAt: string;
  updatedAt: string;
}

// User
export interface User {
  id: string;
  tenantId: string;
  descopeUserId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  onboardedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Permission
export interface Permission {
  id: string;
  key: string;
  description: string;
  createdAt: string;
}

// Role definition
export interface RoleDefinition {
  id: string;
  key: Role;
  name: string;
  description: string;
  icon: string;
  defaultSections: string[];
  createdAt: string;
}

// Role-Permission mapping
export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  createdAt: string;
}

// Plugin/Capability
export interface Plugin {
  id: string;
  tenantId: string;
  slug: string;
  name: string;
  publisher: string;
  version: string;
  publicationState: "published" | "draft" | "deprecated";
  installed: boolean;
  createdAt: string;
  updatedAt: string;
}

// Capability
export interface Capability {
  id: string;
  tenantId: string;
  key: string;
  name: string;
  type: CapabilityType;
  provider: string;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  scopes?: string[];
  risk: "low" | "medium" | "high";
  approvalPolicy: "auto" | "review" | "admin";
  createdAt: string;
  updatedAt: string;
}

// Agent
export interface Agent {
  id: string;
  tenantId: string;
  name: string;
  instructions: string;
  status: "active" | "inactive" | "error";
  createdAt: string;
  updatedAt: string;
}

// Agent-Capability mapping
export interface AgentCapability {
  id: string;
  agentId: string;
  capabilityId: string;
  createdAt: string;
}

// Deployment
export interface Deployment {
  id: string;
  tenantId: string;
  targetType: "plugin" | "agent" | "workbench" | "capability" | "config";
  targetId: string;
  environment: Environment;
  status: "pending" | "active" | "inactive" | "error";
  version: string;
  region: string;
  createdAt: string;
  updatedAt: string;
}

// Memory item
export interface MemoryItem {
  id: string;
  tenantId: string;
  scope: "agent" | "operational";
  category: string;
  content: Record<string, unknown>;
  provenance: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// Audit log
export interface AuditLog {
  id: string;
  tenantId: string;
  actorId: string;
  action: string;
  entity: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// Repository interfaces
export interface ProfileRepo {
  get(userId: string): Promise<UserProfile | null>;
  create(profile: Omit<UserProfile, "id" | "createdAt" | "updatedAt">): Promise<UserProfile>;
  update(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | null>;
  listByTenant(tenantId: string): Promise<UserProfile[]>;
}

export interface TenantRepo {
  get(tenantId: string): Promise<Tenant | null>;
  getBySlug(slug: string): Promise<Tenant | null>;
  create(tenant: Omit<Tenant, "id" | "createdAt" | "updatedAt">): Promise<Tenant>;
  update(tenantId: string, updates: Partial<Tenant>): Promise<Tenant | null>;
  listAll(): Promise<Tenant[]>;
  validateSlug(slug: string): Promise<boolean>;
}

export interface UserRepo {
  get(userId: string): Promise<User | null>;
  getByDescope(descopeUserId: string): Promise<User | null>;
  create(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User>;
  update(userId: string, updates: Partial<User>): Promise<User | null>;
  listByTenant(tenantId: string): Promise<User[]>;
}

export interface PermissionRepo {
  get(permissionId: string): Promise<Permission | null>;
  getByKey(key: string): Promise<Permission | null>;
  listAll(): Promise<Permission[]>;
}

export interface RoleDefinitionRepo {
  get(roleId: string): Promise<RoleDefinition | null>;
  getByKey(key: Role): Promise<RoleDefinition | null>;
  listAll(): Promise<RoleDefinition[]>;
}

export interface RolePermissionRepo {
  getPermissionsForRole(roleId: string): Promise<Permission[]>;
  grant(roleId: string, permissionId: string): Promise<RolePermission>;
  revoke(roleId: string, permissionId: string): Promise<boolean>;
}

export interface PluginRepo {
  get(pluginId: string): Promise<Plugin | null>;
  listByTenant(tenantId: string): Promise<Plugin[]>;
  create(plugin: Omit<Plugin, "id" | "createdAt" | "updatedAt">): Promise<Plugin>;
  update(pluginId: string, updates: Partial<Plugin>): Promise<Plugin | null>;
}

export interface CapabilityRepo {
  get(capabilityId: string): Promise<Capability | null>;
  listByTenant(tenantId: string): Promise<Capability[]>;
  listAvailable(tenantId: string): Promise<Capability[]>;
  create(capability: Omit<Capability, "id" | "createdAt" | "updatedAt">): Promise<Capability>;
}

export interface AgentRepo {
  get(agentId: string): Promise<Agent | null>;
  listByTenant(tenantId: string): Promise<Agent[]>;
  create(agent: Omit<Agent, "id" | "createdAt" | "updatedAt">): Promise<Agent>;
  getCapabilities(agentId: string): Promise<Capability[]>;
}

export interface DeploymentRepo {
  get(deploymentId: string): Promise<Deployment | null>;
  listByTenant(tenantId: string): Promise<Deployment[]>;
  listByEnvironment(tenantId: string, environment: Environment): Promise<Deployment[]>;
  create(deployment: Omit<Deployment, "id" | "createdAt" | "updatedAt">): Promise<Deployment>;
}

export interface MemoryRepo {
  get(memoryId: string): Promise<MemoryItem | null>;
  listByTenant(tenantId: string): Promise<MemoryItem[]>;
  create(memory: Omit<MemoryItem, "id" | "createdAt" | "updatedAt">): Promise<MemoryItem>;
}

export interface AuditRepo {
  log(audit: Omit<AuditLog, "id" | "createdAt">): Promise<AuditLog>;
  listByTenant(tenantId: string, limit?: number): Promise<AuditLog[]>;
}

// Main provider interface
export interface DataProvider {
  profiles: ProfileRepo;
  tenants: TenantRepo;
  users: UserRepo;
  permissions: PermissionRepo;
  roleDefinitions: RoleDefinitionRepo;
  rolePermissions: RolePermissionRepo;
  plugins: PluginRepo;
  capabilities: CapabilityRepo;
  agents: AgentRepo;
  deployments: DeploymentRepo;
  memory: MemoryRepo;
  audit: AuditRepo;
}
