import { nanoid } from "nanoid";
import type {
  DataProvider,
  UserProfile,
  Tenant,
  User,
  Permission,
  RoleDefinition,
  RolePermission,
  Plugin,
  Capability,
  Agent,
  AgentCapability,
  Deployment,
  MemoryItem,
  AuditLog,
  ProfileRepo,
  TenantRepo,
  UserRepo,
  PermissionRepo,
  RoleDefinitionRepo,
  RolePermissionRepo,
  PluginRepo,
  CapabilityRepo,
  AgentRepo,
  DeploymentRepo,
  MemoryRepo,
  AuditRepo,
  Role,
} from "./types";

// Seed data
const SEED_TENANTS: Record<string, Omit<Tenant, "id">> = {
  "saas-demo": {
    name: "SaaS Corp",
    slug: "saas-corp",
    industry: "saas",
    environment: "customer-zero",
    status: "active",
    branding: {
      primaryColor: "#2563EB",
      backgroundColor: "#F0F9FF",
      tagline: "Streamline your SaaS operations",
    },
    landing: {
      headline: "Run your SaaS with confidence",
      subhead: "Connect your tools, automate workflows, and scale without limits",
      featuredPluginIds: [],
      featuredAgentIds: [],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "health-demo": {
    name: "HealthTech Inc",
    slug: "healthtech",
    industry: "healthcare",
    environment: "customer-zero",
    status: "active",
    branding: {
      primaryColor: "#DC2626",
      backgroundColor: "#FEF2F2",
      tagline: "Healthcare at scale",
    },
    landing: {
      headline: "Transform healthcare delivery",
      subhead: "Integrate your clinical and business systems for better patient outcomes",
      featuredPluginIds: [],
      featuredAgentIds: [],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  "fintech-demo": {
    name: "Fintech Solutions",
    slug: "fintech-solutions",
    industry: "fintech",
    environment: "customer-zero",
    status: "active",
    branding: {
      primaryColor: "#059669",
      backgroundColor: "#F0FDF4",
      tagline: "Financial operations reimagined",
    },
    landing: {
      headline: "Build fintech your way",
      subhead: "Connect banking, payments, compliance, and trading in one platform",
      featuredPluginIds: [],
      featuredAgentIds: [],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

const SEED_ROLES: Record<Role, Omit<RoleDefinition, "id">> = {
  founder: {
    key: "founder",
    name: "Founder",
    description: "Company overview and strategic decisions",
    icon: "Crown",
    defaultSections: ["company-overview", "priorities", "revenue", "pipeline", "agent-activity"],
    createdAt: new Date().toISOString(),
  },
  "sales-rep": {
    key: "sales-rep",
    name: "Sales Representative",
    description: "Account and opportunity management",
    icon: "TrendingUp",
    defaultSections: ["accounts", "contacts", "opportunities", "activities", "playbooks"],
    createdAt: new Date().toISOString(),
  },
  "sales-manager": {
    key: "sales-manager",
    name: "Sales Manager",
    description: "Pipeline and team performance",
    icon: "BarChart3",
    defaultSections: ["pipeline", "forecast", "team-performance", "deal-risk"],
    createdAt: new Date().toISOString(),
  },
  "cs-manager": {
    key: "cs-manager",
    name: "Customer Success Manager",
    description: "Customer portfolio and renewals",
    icon: "Users",
    defaultSections: ["portfolio", "account-360", "health", "renewals", "qbrs"],
    createdAt: new Date().toISOString(),
  },
  marketing: {
    key: "marketing",
    name: "Marketing",
    description: "Campaigns and content management",
    icon: "Megaphone",
    defaultSections: ["campaigns", "content", "calendar", "analytics", "launches"],
    createdAt: new Date().toISOString(),
  },
  finance: {
    key: "finance",
    name: "Finance",
    description: "Revenue and financial planning",
    icon: "DollarSign",
    defaultSections: ["revenue", "expenses", "subscriptions", "forecast", "costs"],
    createdAt: new Date().toISOString(),
  },
  operations: {
    key: "operations",
    name: "Operations",
    description: "Tasks and service health",
    icon: "Zap",
    defaultSections: ["queues", "tasks", "approvals", "incidents", "deployments"],
    createdAt: new Date().toISOString(),
  },
  product: {
    key: "product",
    name: "Product",
    description: "Roadmap and feature management",
    icon: "Lightbulb",
    defaultSections: ["roadmap", "feedback", "releases", "decisions"],
    createdAt: new Date().toISOString(),
  },
  engineering: {
    key: "engineering",
    name: "Engineering & Integration",
    description: "Connections and deployments",
    icon: "Code",
    defaultSections: ["connections", "capabilities", "runs", "logs", "deployments"],
    createdAt: new Date().toISOString(),
  },
  revops: {
    key: "revops",
    name: "Revenue Operations",
    description: "Revenue architecture and pipeline operations",
    icon: "Activity",
    defaultSections: ["pipeline", "forecast", "revenue", "analytics"],
    createdAt: new Date().toISOString(),
  },
  support: {
    key: "support",
    name: "Customer Support",
    description: "Ticket resolution and customer satisfaction",
    icon: "LifeBuoy",
    defaultSections: ["queues", "tasks", "incidents"],
    createdAt: new Date().toISOString(),
  },
  hr: {
    key: "hr",
    name: "People & Talent",
    description: "Team growth, onboarding, and workforce policies",
    icon: "Users",
    defaultSections: ["company-overview", "teams", "onboarding"],
    createdAt: new Date().toISOString(),
  },
  legal: {
    key: "legal",
    name: "Legal & Compliance",
    description: "Contract approvals and regulatory compliance",
    icon: "Scale",
    defaultSections: ["approvals", "decisions", "audit"],
    createdAt: new Date().toISOString(),
  },
  admin: {
    key: "admin",
    name: "Platform Administrator",
    description: "Organization and system management",
    icon: "Settings",
    defaultSections: ["organizations", "users", "roles", "plugins", "audit"],
    createdAt: new Date().toISOString(),
  },
};

const SEED_PERMISSIONS: Omit<Permission, "id">[] = [
  { key: "view:dashboard", description: "View dashboards", createdAt: new Date().toISOString() },
  { key: "view:reports", description: "View reports", createdAt: new Date().toISOString() },
  {
    key: "edit:opportunities",
    description: "Edit opportunities",
    createdAt: new Date().toISOString(),
  },
  { key: "manage:users", description: "Manage users", createdAt: new Date().toISOString() },
  { key: "view:admin", description: "Access admin panel", createdAt: new Date().toISOString() },
];

// In-memory storage
class InMemoryStorage {
  private profiles = new Map<string, UserProfile>();
  private tenants = new Map<string, Tenant>();
  private users = new Map<string, User>();
  private permissions = new Map<string, Permission>();
  private roleDefinitions = new Map<string, RoleDefinition>();
  private rolePermissions = new Map<string, RolePermission>();
  private plugins = new Map<string, Plugin>();
  private capabilities = new Map<string, Capability>();
  private agents = new Map<string, Agent>();
  private agentCapabilities = new Map<string, AgentCapability>();
  private deployments = new Map<string, Deployment>();
  private memoryItems = new Map<string, MemoryItem>();
  private auditLogs: AuditLog[] = [];

  constructor() {
    this.initializeSeedData();
  }

  private initializeSeedData() {
    // Seed tenants
    Object.entries(SEED_TENANTS).forEach(([key, tenant]) => {
      const id = key;
      this.tenants.set(id, { ...tenant, id });
    });

    // Seed role definitions
    Object.values(SEED_ROLES).forEach((role) => {
      const id = role.key;
      this.roleDefinitions.set(id, { ...role, id });
    });

    // Seed permissions
    SEED_PERMISSIONS.forEach((perm) => {
      const id = nanoid();
      this.permissions.set(id, { ...perm, id });
    });

    // Seed demo user profile for quick testing
    const demoProfile: UserProfile = {
      id: "profile-demo-001",
      userId: "user-demo-001",
      tenantId: "saas-demo",
      name: "Demo User",
      email: "demo@spineworkspace.com",
      role: "founder",
      department: "engineering",
      industry: "saas",
      onboardedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.profiles.set(demoProfile.userId, demoProfile);
  }

  getProfiles() {
    return this.profiles;
  }

  getTenants() {
    return this.tenants;
  }

  getUsers() {
    return this.users;
  }

  getPermissions() {
    return this.permissions;
  }

  getRoleDefinitions() {
    return this.roleDefinitions;
  }

  getRolePermissions() {
    return this.rolePermissions;
  }

  getPlugins() {
    return this.plugins;
  }

  getCapabilities() {
    return this.capabilities;
  }

  getAgents() {
    return this.agents;
  }

  getAgentCapabilities() {
    return this.agentCapabilities;
  }

  getDeployments() {
    return this.deployments;
  }

  getMemoryItems() {
    return this.memoryItems;
  }

  getAuditLogs() {
    return this.auditLogs;
  }
}

const storage = new InMemoryStorage();

// Repository implementations
class InMemoryProfileRepo implements ProfileRepo {
  async get(userId: string) {
    return storage.getProfiles().get(userId) || null;
  }

  async create(profile: Omit<UserProfile, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullProfile: UserProfile = {
      ...profile,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getProfiles().set(profile.userId, fullProfile);
    return fullProfile;
  }

  async update(userId: string, updates: Partial<UserProfile>) {
    const existing = storage.getProfiles().get(userId);
    if (!existing) return null;
    const updated: UserProfile = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    storage.getProfiles().set(userId, updated);
    return updated;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getProfiles().values()).filter((p) => p.tenantId === tenantId);
  }
}

class InMemoryTenantRepo implements TenantRepo {
  async get(tenantId: string) {
    return storage.getTenants().get(tenantId) || null;
  }

  async getBySlug(slug: string) {
    return Array.from(storage.getTenants().values()).find((t) => t.slug === slug) || null;
  }

  async create(tenant: Omit<Tenant, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullTenant: Tenant = {
      ...tenant,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getTenants().set(fullTenant.id, fullTenant);
    return fullTenant;
  }

  async update(tenantId: string, updates: Partial<Tenant>) {
    const existing = storage.getTenants().get(tenantId);
    if (!existing) return null;
    const updated: Tenant = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    storage.getTenants().set(tenantId, updated);
    return updated;
  }

  async listAll() {
    return Array.from(storage.getTenants().values());
  }

  async validateSlug(slug: string) {
    // Check if slug is DNS-safe and unique
    const dnsRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
    const reserved = ["www", "app", "api", "admin", "docs", "localhost", "staging", "dev"];

    if (!dnsRegex.test(slug)) return false;
    if (reserved.includes(slug)) return false;
    if (await this.getBySlug(slug)) return false;

    return true;
  }
}

class InMemoryUserRepo implements UserRepo {
  async get(userId: string) {
    return storage.getUsers().get(userId) || null;
  }

  async getByDescope(descopeUserId: string) {
    return (
      Array.from(storage.getUsers().values()).find((u) => u.descopeUserId === descopeUserId) || null
    );
  }

  async create(user: Omit<User, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullUser: User = {
      ...user,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getUsers().set(fullUser.id, fullUser);
    return fullUser;
  }

  async update(userId: string, updates: Partial<User>) {
    const existing = storage.getUsers().get(userId);
    if (!existing) return null;
    const updated: User = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    storage.getUsers().set(userId, updated);
    return updated;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getUsers().values()).filter((u) => u.tenantId === tenantId);
  }
}

class InMemoryPermissionRepo implements PermissionRepo {
  async get(permissionId: string) {
    return storage.getPermissions().get(permissionId) || null;
  }

  async getByKey(key: string) {
    return Array.from(storage.getPermissions().values()).find((p) => p.key === key) || null;
  }

  async listAll() {
    return Array.from(storage.getPermissions().values());
  }
}

class InMemoryRoleDefinitionRepo implements RoleDefinitionRepo {
  async get(roleId: string) {
    return storage.getRoleDefinitions().get(roleId) || null;
  }

  async getByKey(key: Role) {
    return storage.getRoleDefinitions().get(key) || null;
  }

  async listAll() {
    return Array.from(storage.getRoleDefinitions().values());
  }
}

class InMemoryRolePermissionRepo implements RolePermissionRepo {
  async getPermissionsForRole(roleId: string) {
    const rolePerms = Array.from(storage.getRolePermissions().values()).filter(
      (rp) => rp.roleId === roleId
    );
    return rolePerms.map((rp) => storage.getPermissions().get(rp.permissionId)!).filter(Boolean);
  }

  async grant(roleId: string, permissionId: string) {
    const rp: RolePermission = {
      id: nanoid(),
      roleId,
      permissionId,
      createdAt: new Date().toISOString(),
    };
    storage.getRolePermissions().set(rp.id, rp);
    return rp;
  }

  async revoke(roleId: string, permissionId: string) {
    const entries = Array.from(storage.getRolePermissions().entries());
    for (const [id, rp] of entries) {
      if (rp.roleId === roleId && rp.permissionId === permissionId) {
        storage.getRolePermissions().delete(id);
        return true;
      }
    }
    return false;
  }
}

class InMemoryPluginRepo implements PluginRepo {
  async get(pluginId: string) {
    return storage.getPlugins().get(pluginId) || null;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getPlugins().values()).filter((p) => p.tenantId === tenantId);
  }

  async create(plugin: Omit<Plugin, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullPlugin: Plugin = {
      ...plugin,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getPlugins().set(fullPlugin.id, fullPlugin);
    return fullPlugin;
  }

  async update(pluginId: string, updates: Partial<Plugin>) {
    const existing = storage.getPlugins().get(pluginId);
    if (!existing) return null;
    const updated: Plugin = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    storage.getPlugins().set(pluginId, updated);
    return updated;
  }
}

class InMemoryCapabilityRepo implements CapabilityRepo {
  async get(capabilityId: string) {
    return storage.getCapabilities().get(capabilityId) || null;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getCapabilities().values()).filter((c) => c.tenantId === tenantId);
  }

  async listAvailable(tenantId: string) {
    return Array.from(storage.getCapabilities().values()).filter(
      (c) => c.tenantId === tenantId && c.risk !== "high"
    );
  }

  async create(capability: Omit<Capability, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullCapability: Capability = {
      ...capability,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getCapabilities().set(fullCapability.id, fullCapability);
    return fullCapability;
  }
}

class InMemoryAgentRepo implements AgentRepo {
  async get(agentId: string) {
    return storage.getAgents().get(agentId) || null;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getAgents().values()).filter((a) => a.tenantId === tenantId);
  }

  async create(agent: Omit<Agent, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullAgent: Agent = {
      ...agent,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getAgents().set(fullAgent.id, fullAgent);
    return fullAgent;
  }

  async getCapabilities(agentId: string) {
    const agentCaps = Array.from(storage.getAgentCapabilities().values()).filter(
      (ac) => ac.agentId === agentId
    );
    return agentCaps.map((ac) => storage.getCapabilities().get(ac.capabilityId)!).filter(Boolean);
  }
}

class InMemoryDeploymentRepo implements DeploymentRepo {
  async get(deploymentId: string) {
    return storage.getDeployments().get(deploymentId) || null;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getDeployments().values()).filter((d) => d.tenantId === tenantId);
  }

  async listByEnvironment(tenantId: string, environment) {
    return Array.from(storage.getDeployments().values()).filter(
      (d) => d.tenantId === tenantId && d.environment === environment
    );
  }

  async create(deployment: Omit<Deployment, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullDeployment: Deployment = {
      ...deployment,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getDeployments().set(fullDeployment.id, fullDeployment);
    return fullDeployment;
  }
}

class InMemoryMemoryRepo implements MemoryRepo {
  async get(memoryId: string) {
    return storage.getMemoryItems().get(memoryId) || null;
  }

  async listByTenant(tenantId: string) {
    return Array.from(storage.getMemoryItems().values()).filter((m) => m.tenantId === tenantId);
  }

  async create(memory: Omit<MemoryItem, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const fullMemory: MemoryItem = {
      ...memory,
      id: nanoid(),
      createdAt: now,
      updatedAt: now,
    };
    storage.getMemoryItems().set(fullMemory.id, fullMemory);
    return fullMemory;
  }
}

class InMemoryAuditRepo implements AuditRepo {
  async log(audit: Omit<AuditLog, "id" | "createdAt">) {
    const now = new Date().toISOString();
    const fullAudit: AuditLog = {
      ...audit,
      id: nanoid(),
      createdAt: now,
    };
    storage.getAuditLogs().push(fullAudit);
    return fullAudit;
  }

  async listByTenant(tenantId: string, limit = 100) {
    return storage
      .getAuditLogs()
      .filter((a) => a.tenantId === tenantId)
      .slice(-limit)
      .reverse();
  }
}

export class InMemoryDataProvider implements DataProvider {
  profiles = new InMemoryProfileRepo();
  tenants = new InMemoryTenantRepo();
  users = new InMemoryUserRepo();
  permissions = new InMemoryPermissionRepo();
  roleDefinitions = new InMemoryRoleDefinitionRepo();
  rolePermissions = new InMemoryRolePermissionRepo();
  plugins = new InMemoryPluginRepo();
  capabilities = new InMemoryCapabilityRepo();
  agents = new InMemoryAgentRepo();
  deployments = new InMemoryDeploymentRepo();
  memory = new InMemoryMemoryRepo();
  audit = new InMemoryAuditRepo();
}
