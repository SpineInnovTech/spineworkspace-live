/**
 * MCP Pool — Capability Registry.
 *
 * Maintains the set of registered MCP services and provides lookups
 * by capability name and version. Backed by in-memory state; can be
 * extended with KV persistence for multi-worker durability.
 */

import type {
  MCPServiceManifest,
  PoolEntry,
  PoolEntryStatus,
  CapabilityQuery,
  CapabilityResolution,
  InvocationContext,
  McpCapabilityPlane,
  McpTrustClassification,
  McpBindingSubject,
  McpRegistryEntrySummary,
} from "./types";

const PLATFORM_OPERATOR_TENANT = "iw-platform-operator";

export interface RegistryRegistrationOptions {
  allowedWorkspaces?: string[];
  allowedRoles?: string[];
  plane?: McpCapabilityPlane;
  trust?: McpTrustClassification;
  supportedBindingSubjects?: McpBindingSubject[];
}

export class Registry {
  /** Service ID → PoolEntry */
  private services = new Map<string, PoolEntry>();

  /** Capability name → array of service IDs that provide it (ordered by registration). */
  private capabilityIndex = new Map<string, string[]>();

  /** Revoked tenant ID → revocation reason. */
  private revokedTenants = new Map<string, string>();

  // ── Registration ────────────────────────────────────────────────────────

  /**
   * Register an MCP service with the registry.
   * Throws if a service with the same ID is already registered.
   */
  register(
    manifest: MCPServiceManifest,
    targetBinding: string,
    allowedTenants: string[] = [],
    allowedUsers: string[] = [],
    options: RegistryRegistrationOptions = {}
  ): PoolEntry {
    if (this.services.has(manifest.id)) {
      throw new Error(`MCP service "${manifest.id}" is already registered`);
    }

    const entry: PoolEntry = {
      manifest,
      targetBinding,
      status: this.freshStatus(),
      registeredAt: new Date().toISOString(),
      allowedTenants,
      allowedUsers,
      allowedWorkspaces: options.allowedWorkspaces ?? [],
      allowedRoles: options.allowedRoles ?? [],
      plane: options.plane ?? (manifest.id === "dev-mcp" ? "development" : undefined),
      revoked: false,
      trust: options.trust ?? "first_party",
      supportedBindingSubjects:
        options.supportedBindingSubjects ??
        (allowedTenants.length > 0 ? ["platform"] : ["platform", "organization"]),
    };

    this.services.set(manifest.id, entry);

    // Index each capability
    for (const cap of manifest.capabilities) {
      const existing = this.capabilityIndex.get(cap.name) || [];
      existing.push(manifest.id);
      this.capabilityIndex.set(cap.name, existing);
    }

    return entry;
  }

  /** Revoke a registered MCP service immediately so all lookups & invocations deny it. */
  revokeService(serviceId: string, reason = "revoked_by_operator"): boolean {
    const entry = this.services.get(serviceId);
    if (!entry) return false;
    entry.revoked = true;
    entry.revokedAt = new Date().toISOString();
    entry.revocationReason = reason;
    return true;
  }

  /** Restore a previously revoked MCP service. */
  restoreService(serviceId: string): boolean {
    const entry = this.services.get(serviceId);
    if (!entry) return false;
    entry.revoked = false;
    entry.revokedAt = undefined;
    entry.revocationReason = undefined;
    return true;
  }

  /** Revoke all MCP registry access for a tenant immediately. */
  revokeTenant(tenantId: string, reason = "tenant_revoked"): void {
    const normalized = tenantId.trim();
    if (!normalized) return;
    this.revokedTenants.set(normalized, reason);
  }

  /** Restore MCP registry access for a tenant. */
  restoreTenant(tenantId: string): boolean {
    return this.revokedTenants.delete(tenantId.trim());
  }

  isServiceRevoked(serviceId: string): boolean {
    return Boolean(this.services.get(serviceId)?.revoked);
  }

  isTenantRevoked(tenantId: string): boolean {
    return this.revokedTenants.has(tenantId.trim());
  }

  /**
   * Unregister an MCP service. Returns true if removed.
   */
  unregister(serviceId: string): boolean {
    const entry = this.services.get(serviceId);
    if (!entry) return false;

    // Remove from capability index
    for (const cap of entry.manifest.capabilities) {
      const providers = this.capabilityIndex.get(cap.name);
      if (providers) {
        const filtered = providers.filter((id) => id !== serviceId);
        if (filtered.length === 0) {
          this.capabilityIndex.delete(cap.name);
        } else {
          this.capabilityIndex.set(cap.name, filtered);
        }
      }
    }

    this.services.delete(serviceId);
    return true;
  }

  // ── Lookup ──────────────────────────────────────────────────────────────

  /** Get a registered entry by service ID. */
  get(serviceId: string): PoolEntry | undefined {
    return this.services.get(serviceId);
  }

  /** List all registered entries. */
  list(): PoolEntry[] {
    return Array.from(this.services.values());
  }

  /** List all registered service manifests. */
  listManifests(): MCPServiceManifest[] {
    return this.list().map((e) => e.manifest);
  }

  /** List all unique capability names across the pool. */
  listCapabilityNames(): string[] {
    return Array.from(this.capabilityIndex.keys()).sort();
  }

  /**
   * Evaluate whether a caller scope is permitted to view/use a registry entry.
   * Unscoped callers (no verified tenantId) never see tenant-restricted,
   * user/workspace/role-restricted, revoked, or development-plane services.
   */
  isEntryAuthorizedForScope(
    entry: PoolEntry,
    scope?: Partial<InvocationContext>,
    options: { requireUserIfRestricted?: boolean } = {}
  ): { allowed: true } | { allowed: false; reason: string } {
    if (entry.revoked) {
      return {
        allowed: false,
        reason: `Service "${entry.manifest.id}" is revoked (${entry.revocationReason ?? "revoked"})`,
      };
    }

    const effectivePlane = this.resolveEntryPlane(entry);
    const tenantId = scope?.tenantId?.trim() ?? "";

    if (!tenantId) {
      if (
        entry.allowedTenants.length > 0 ||
        entry.allowedUsers.length > 0 ||
        (entry.allowedWorkspaces?.length ?? 0) > 0 ||
        (entry.allowedRoles?.length ?? 0) > 0 ||
        effectivePlane === "development" ||
        entry.manifest.id === "dev-mcp"
      ) {
        return {
          allowed: false,
          reason: `Verified tenant scope required for service "${entry.manifest.id}"`,
        };
      }
      return { allowed: true };
    }

    if (this.revokedTenants.has(tenantId)) {
      return {
        allowed: false,
        reason: `Tenant "${tenantId}" MCP registry access is revoked (${this.revokedTenants.get(tenantId)})`,
      };
    }

    if (entry.allowedTenants.length > 0 && !entry.allowedTenants.includes(tenantId)) {
      return {
        allowed: false,
        reason: `Tenant "${tenantId}" is not allowed to invoke service "${entry.manifest.id}"`,
      };
    }

    if (
      (effectivePlane === "development" || entry.manifest.id === "dev-mcp") &&
      tenantId !== PLATFORM_OPERATOR_TENANT
    ) {
      return {
        allowed: false,
        reason: `Development plane service "${entry.manifest.id}" is isolated to platform operators`,
      };
    }

    const allowedWorkspaces = entry.allowedWorkspaces ?? [];
    if (allowedWorkspaces.length > 0) {
      const workspaceId = scope?.workspaceId?.trim() ?? "";
      if (!workspaceId || !allowedWorkspaces.includes(workspaceId)) {
        return {
          allowed: false,
          reason: `Workspace "${workspaceId}" is not allowed to invoke service "${entry.manifest.id}"`,
        };
      }
    }

    if (entry.allowedUsers.length > 0) {
      const userId = scope?.userId?.trim() ?? "";
      if (userId || options.requireUserIfRestricted) {
        if (!userId || !entry.allowedUsers.includes(userId)) {
          return {
            allowed: false,
            reason: `User "${userId}" is not allowed to invoke service "${entry.manifest.id}"`,
          };
        }
      }
    }

    const allowedRoles = entry.allowedRoles ?? [];
    if (allowedRoles.length > 0) {
      const callerRoles = Array.isArray(scope?.roles) ? scope.roles : [];
      const hasRole = callerRoles.some((role) => allowedRoles.includes(role));
      if (!hasRole) {
        return {
          allowed: false,
          reason: `Caller role is not allowed to invoke service "${entry.manifest.id}"`,
        };
      }
    }

    return { allowed: true };
  }

  /** List entries visible to a verified caller scope (fail-closed). */
  listAuthorized(scope?: Partial<InvocationContext>): PoolEntry[] {
    return this.list().filter(
      (entry) =>
        this.isEntryAuthorizedForScope(entry, scope, { requireUserIfRestricted: true }).allowed
    );
  }

  /** List manifests visible to a verified caller scope. */
  listAuthorizedManifests(scope?: Partial<InvocationContext>): MCPServiceManifest[] {
    return this.listAuthorized(scope).map((e) => e.manifest);
  }

  /** List unique capability names visible to a verified caller scope. */
  listAuthorizedCapabilityNames(scope?: Partial<InvocationContext>): string[] {
    const names = new Set<string>();
    for (const entry of this.listAuthorized(scope)) {
      for (const cap of entry.manifest.capabilities) {
        names.add(cap.name);
      }
    }
    return Array.from(names).sort();
  }

  /** Project authorized services into canonical mcp-registry-entry.v1 descriptors. */
  listRegistryEntries(scope?: Partial<InvocationContext>): McpRegistryEntrySummary[] {
    return this.listAuthorized(scope).map((entry) => ({
      version: "mcp-registry-entry.v1",
      resourceId: `mcp:${entry.manifest.id}`,
      serverKey: entry.manifest.id,
      serverName: entry.manifest.name,
      releaseVersion: entry.manifest.version,
      trust: entry.trust ?? "first_party",
      supportedBindingSubjects:
        entry.supportedBindingSubjects ??
        (entry.allowedTenants.length > 0 ? ["platform"] : ["platform", "organization"]),
      registrationStatus: entry.revoked ? "revoked" : "published",
      plane: this.resolveEntryPlane(entry),
      declaredCapabilities: entry.manifest.capabilities.map((c) => c.name),
      allowedTenants: [...entry.allowedTenants],
      status: entry.status.kind,
    }));
  }

  private resolveEntryPlane(entry: PoolEntry): McpCapabilityPlane {
    if (entry.plane) return entry.plane;
    if (entry.manifest.id === "dev-mcp") return "development";
    if (
      entry.manifest.description?.includes("AI") ||
      entry.manifest.description?.includes("reasoning") ||
      entry.manifest.description?.includes("search")
    ) {
      return "cognitive";
    }
    return "operational";
  }

  // ── Resolution ──────────────────────────────────────────────────────────

  /**
   * Resolve a capability query to the best-matching MCP.
   * Uses first-registered-wins for services providing the same capability.
   * Version resolution is exact-match currently (semver range TBD).
   */
  resolve(query: CapabilityQuery): CapabilityResolution | null {
    const providers = this.capabilityIndex.get(query.capability);
    if (!providers || providers.length === 0) return null;

    for (const serviceId of providers) {
      const entry = this.services.get(serviceId);
      if (!entry) continue;

      const match = entry.manifest.capabilities.find((c) => c.name === query.capability);
      if (!match) continue;

      // If version constraint specified, check exact match for now
      if (query.version && match.version !== query.version) continue;

      return {
        declaration: match,
        service: entry.manifest,
        targetBinding: entry.targetBinding,
      };
    }

    return null;
  }

  /**
   * Resolve a capability with tenant/client/org governance enforcement.
   *
   * Applies constraints in order:
   * 1. Registered tenant/user scope
   * 2. Plane compatibility
   * 3. Cross-tenant invocation rules
   * 4. Machine/client invocation rules
   */
  resolveWithGovernance(
    query: CapabilityQuery,
    context: InvocationContext
  ): CapabilityResolution | { status: "error"; error: string } {
    if (!context.tenantId?.trim() || !context.userId?.trim()) {
      return {
        status: "error",
        error: "Verified tenantId and userId are required in invocation context",
      };
    }

    const resolution = this.resolve(query);
    if (!resolution) {
      return {
        status: "error",
        error: `Capability "${query.capability}"${query.version ? ` (v${query.version})` : ""} not found in pool`,
      };
    }

    const capability = resolution.declaration;
    const service = resolution.service;
    const entry = this.services.get(service.id);
    if (!entry) {
      return {
        status: "error",
        error: `Resolved service "${service.id}" is not registered`,
      };
    }

    // 1. Revocation + tenant + dev-plane + workspace + user + role checks (before binding)
    const scopeDecision = this.isEntryAuthorizedForScope(entry, context, {
      requireUserIfRestricted: true,
    });
    if (!scopeDecision.allowed) {
      return {
        status: "error",
        error: scopeDecision.reason,
      };
    }

    const capabilityPlane = capability.plane ?? this.resolveEntryPlane(entry);

    // 2. Plane compatibility + isolated development-plane check
    if (capabilityPlane === "development" && context.tenantId !== PLATFORM_OPERATOR_TENANT) {
      return {
        status: "error",
        error: `Development plane capability "${query.capability}" is isolated to platform operators`,
      };
    }

    if (context.plane && context.plane !== capabilityPlane) {
      return {
        status: "error",
        error: `Plane mismatch: request is "${context.plane}", but capability "${query.capability}" is "${capabilityPlane}"`,
      };
    }

    // 3. Cross-tenant constraints
    const isCrossTenant =
      typeof context.targetTenantId === "string" &&
      context.targetTenantId.length > 0 &&
      context.targetTenantId !== context.tenantId;

    if (isCrossTenant && !capability.crossTenant) {
      return {
        status: "error",
        error: `Cross-tenant invocation is not allowed for capability "${query.capability}"`,
      };
    }

    // 4. Machine/client constraints
    if (context.isMachineClient && !capability.machineClient) {
      return {
        status: "error",
        error: `Machine/client invocation is not allowed for capability "${query.capability}"`,
      };
    }

    return resolution;
  }

  /**
   * Resolve a capability and return the service binding name.
   * Convenience wrapper that throws on failure.
   */
  resolveBinding(query: CapabilityQuery): string {
    const resolution = this.resolve(query);
    if (!resolution) {
      throw new Error(
        `No MCP provides capability "${query.capability}"${query.version ? ` at version "${query.version}"` : ""}`
      );
    }
    return resolution.targetBinding;
  }

  // ── Status ──────────────────────────────────────────────────────────────

  /** Update the health status for a registered service. */
  updateStatus(serviceId: string, status: Partial<PoolEntryStatus>): void {
    const entry = this.services.get(serviceId);
    if (!entry) return;
    entry.status = { ...entry.status, ...status };
  }

  // ── Internals ───────────────────────────────────────────────────────────

  private freshStatus(): PoolEntryStatus {
    return {
      kind: "unknown",
      lastChecked: null,
    };
  }
}

export { Registry as McpRegistry };
