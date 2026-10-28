import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function isAuthorizedEntity(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.entity_type) &&
    isString(value.name) &&
    isOptionalString(value.status) &&
    isRecord(value.metadata) &&
    isOptionalString(value.source_tool) &&
    isOptionalString(value.source_id) &&
    isString(value.tenant_id) &&
    isString(value.created_at) &&
    isString(value.updated_at)
  );
}

function isAuthorizedRelationship(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.source_entity_id) &&
    isString(value.target_entity_id) &&
    isString(value.relationship_type) &&
    isNumber(value.strength) &&
    ["spine", "knowledge", "signal", "manual"].includes(value.source as string) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isAuthorizedTimelineEvent(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.type) &&
    isString(value.title) &&
    isOptionalString(value.description) &&
    isOptionalString(value.entity_id) &&
    isOptionalString(value.entity_type) &&
    isOptionalString(value.actor) &&
    isString(value.timestamp) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isAuthorizedSignal(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.type) &&
    ["critical", "high", "medium", "low"].includes(value.severity as string) &&
    isString(value.entity_id) &&
    isString(value.entity_type) &&
    isString(value.title) &&
    isString(value.description) &&
    isRecord(value.data) &&
    isString(value.created_at) &&
    isBoolean(value.acknowledged)
  );
}

function isAuthorizedCapability(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) &&
    isString(value.description) &&
    isString(value.category) &&
    ["available", "configured", "active", "degraded", "unavailable"].includes(
      value.status as string
    ) &&
    isStringArray(value.required_connectors) &&
    isStringArray(value.connected_connectors) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isGovernanceStateProjection(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.capability_id) &&
    ["allowed", "approval_required", "blocked"].includes(value.decision as string) &&
    isString(value.reason) &&
    isOptionalString(value.approver) &&
    isOptionalString(value.expires_at)
  );
}

function isAuthorizedAction(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.capability_id) &&
    isString(value.label) &&
    isRecord(value.parameters) &&
    (value.owner === undefined ||
      (isRecord(value.owner) &&
        ["section", "record", "selection", "signal", "canvas"].includes(
          value.owner.kind as string
        ) &&
        isString(value.owner.id)))
  );
}

function isAuthorizedMemoryRecord(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.memory_type) &&
    isString(value.content) &&
    isString(value.timestamp)
  );
}

function isAuthorizedKnowledgeContext(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (Array.isArray(value.learnings)) {
    if (
      !value.learnings.every(
        (l) => isRecord(l) && isString(l.id) && isString(l.topic) && isString(l.insight)
      )
    ) {
      return false;
    }
  }
  return true;
}

function isAuthorizedProposal(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.title) &&
    isString(value.description) &&
    (value.status === undefined ||
      ["pending", "approved", "rejected", "expired"].includes(value.status as string))
  );
}

function isAuthorizedTwinContext(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (Array.isArray(value.recent_proposals)) {
    if (!value.recent_proposals.every(isAuthorizedProposal)) return false;
  }
  if (Array.isArray(value.entities)) {
    if (!value.entities.every(isAuthorizedEntity)) return false;
  }
  return true;
}

function isReadinessAssessment(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const states = ["off", "adding", "seeded", "ready", "error"];
  return states.includes(value.overall_state as string);
}

function isComposeProvenance(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.spine_read_at) &&
    isString(value.knowledge_read_at) &&
    isString(value.signals_read_at) &&
    (value.cache_hits === undefined || isStringArray(value.cache_hits)) &&
    (value.cache_misses === undefined || isStringArray(value.cache_misses))
  );
}

export function parseResolvedProjectionProfile(value: unknown): ResolvedProjectionProfile | null {
  if (!isRecord(value)) return null;
  if (
    !isString(value.status) ||
    !["configured", "unconfigured", "forbidden_view", "invalid_view", "error"].includes(
      value.status
    )
  ) {
    return null;
  }
  return value as unknown as ResolvedProjectionProfile;
}

const VALID_VIEW_KINDS = new Set([
  "board",
  "table",
  "canvas",
  "dashboard",
  "feed",
  "timeline",
  "map",
  "calendar",
  "matrix",
]);

export function parseAuthorizedProjectionPayload(
  value: unknown
): AuthorizedProjectionPayload | null {
  if (!isRecord(value) || !isRecord(value.workbench) || !isRecord(value.metadata)) {
    return null;
  }
  const wb = value.workbench;
  const entitiesValid =
    isRecord(wb.entities) &&
    Object.values(wb.entities).every(
      (list) => Array.isArray(list) && list.every(isAuthorizedEntity)
    );
  const relationshipsValid =
    Array.isArray(wb.relationships) && wb.relationships.every(isAuthorizedRelationship);
  const timelineValid = Array.isArray(wb.timeline) && wb.timeline.every(isAuthorizedTimelineEvent);
  const memoryValid =
    wb.memory === undefined ||
    (Array.isArray(wb.memory) && wb.memory.every(isAuthorizedMemoryRecord));
  const knowledgeValid = wb.knowledge === undefined || isAuthorizedKnowledgeContext(wb.knowledge);
  const signalsValid = Array.isArray(wb.signals) && wb.signals.every(isAuthorizedSignal);
  const capabilitiesValid =
    Array.isArray(wb.capabilities) && wb.capabilities.every(isAuthorizedCapability);
  const governanceValid =
    Array.isArray(wb.governance) && wb.governance.every(isGovernanceStateProjection);
  const actionsValid = Array.isArray(wb.actions) && wb.actions.every(isAuthorizedAction);
  const twinContextValid = isAuthorizedTwinContext(wb.twinContext);
  const readinessValid = isReadinessAssessment(wb.readiness);
  const metadataValid = isComposeProvenance(value.metadata);

  if (
    !isRecord(wb.profile) ||
    !isString(wb.profile.status) ||
    !isString(wb.profile.projectionId) ||
    (wb.profile.selectedView &&
      isRecord(wb.profile.selectedView) &&
      !VALID_VIEW_KINDS.has(wb.profile.selectedView.kind as string)) ||
    !entitiesValid ||
    !relationshipsValid ||
    !timelineValid ||
    !memoryValid ||
    !knowledgeValid ||
    !signalsValid ||
    !capabilitiesValid ||
    !governanceValid ||
    !actionsValid ||
    !twinContextValid ||
    !readinessValid ||
    !metadataValid
  ) {
    return null;
  }

  return value as unknown as AuthorizedProjectionPayload;
}

const ALLOWED_CONTEXT_SCOPES = new Set([
  "entity",
  "entity_360",
  "relationships",
  "timeline",
  "knowledge",
  "memory",
  "evidence",
  "capabilities",
  "policy",
]);

function isBusinessContextAlignment(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isOptionalString(value.objectiveId) &&
    isOptionalString(value.objectiveLabel) &&
    isOptionalString(value.goalId) &&
    isOptionalString(value.goalLabel) &&
    (value.priorityRank === undefined || isNumber(value.priorityRank)) &&
    isBoolean(value.chainComplete) &&
    ["projection_engine", "unavailable"].includes(value.source as string) &&
    Array.isArray(value.kpis) &&
    value.kpis.every((kpi) =>
      isRecord(kpi) &&
      isString(kpi.dimension) &&
      isString(kpi.label) &&
      isOptionalString(kpi.unit) &&
      isOptionalString(kpi.targetDate) &&
      [kpi.targetValue, kpi.currentValue, kpi.healthScore].every(
        (measure) => measure === undefined || isNumber(measure)
      )
    )
  );
}

export function parseActiveContextBundle(value: unknown): ActiveContextBundle | null {
  if (
    !isRecord(value) ||
    !isRecord(value.principal) ||
    !isRecord(value.projection) ||
    !isRecord(value.selection) ||
    !isRecord(value.entityContext) ||
    !isRecord(value.formation) ||
    !isRecord(value.knowledge) ||
    !isRecord(value.memory) ||
    !isRecord(value.evidence) ||
    !isRecord(value.policy) ||
    !isRecord(value.freshness) ||
    !isRecord(value.uncertainty) ||
    !isRecord(value.returnState)
  ) {
    return null;
  }

  // Business alignment is optional for older assemblers. A present slice must
  // satisfy its contract before any consumer reads KPI arrays or measurements.
  if (value.businessContext !== undefined && value.businessContext !== null &&
      !isBusinessContextAlignment(value.businessContext)) {
    return null;
  }

  // Projection relationship traversal check
  if (value.projection.relationshipTraversal !== undefined) {
    if (
      !isRecord(value.projection.relationshipTraversal) ||
      !isNumber(value.projection.relationshipTraversal.requested) ||
      !isNumber(value.projection.relationshipTraversal.maximum) ||
      !isNumber(value.projection.relationshipTraversal.applied)
    ) {
      return null;
    }
  }

  // Entity Context check
  const ec = value.entityContext;
  if (ec.anchor !== undefined) {
    if (
      !isRecord(ec.anchor) ||
      !isString(ec.anchor.canonicalId) ||
      !isString(ec.anchor.canonicalType) ||
      !Array.isArray(ec.anchor.externalIdentities) ||
      !ec.anchor.externalIdentities.every(
        (id) => isRecord(id) && isString(id.source) && isString(id.externalId)
      )
    ) {
      return null;
    }
  }

  // Entity 360 check
  if (value.entity360 !== null && value.entity360 !== undefined) {
    if (
      !isRecord(value.entity360) ||
      !isRecord(value.entity360.anchor) ||
      !isRecord(value.entity360.profile) ||
      !isRecord(value.entity360.operationalState) ||
      !isRecord(value.entity360.contextMetrics)
    ) {
      return null;
    }
  }

  // Formation check
  if (value.formation.state !== undefined) {
    if (!["complete", "partial", "minimal", "absent"].includes(value.formation.state as string)) {
      return null;
    }
  }

  // Knowledge check — accepts the frozen contract shape (knowledgeId) and the
  // legacy projection shape (topic). Optional authority/role/governance labels
  // pass through when present.
  if (
    !Array.isArray(value.knowledge.items) ||
    !value.knowledge.items.every(
      (item) =>
        isRecord(item) &&
        isString(item.summary) &&
        (isString(item.knowledgeId) || isString(item.topic)) &&
        (item.authority === undefined || isString(item.authority)) &&
        (item.role === undefined || isString(item.role)) &&
        (item.governanceState === undefined || isString(item.governanceState))
    )
  ) {
    return null;
  }

  // Memory check — accepts the frozen contract shape (memoryId) and the legacy
  // projection shape (scope + provenance). Authority labels pass through.
  const mem = value.memory;
  const memoryLists = [mem.user, mem.work, mem.session, mem.entity, mem.organization];
  if (!memoryLists.every((list) => list === undefined || Array.isArray(list))) return null;
  const allMemories = memoryLists.filter(Array.isArray).flat();
  if (
    !allMemories.every(
      (m) =>
        isRecord(m) &&
        isString(m.summary) &&
        isString(m.observedAt) &&
        (isString(m.memoryId) || (isString(m.scope) && isRecord(m.provenance))) &&
        (m.authority === undefined || isString(m.authority)) &&
        (m.role === undefined || isString(m.role)) &&
        (m.governanceState === undefined || isString(m.governanceState)) &&
        (m.writeAuthority === undefined || isString(m.writeAuthority)) &&
        (m.approvalId === undefined || isString(m.approvalId))
    )
  ) {
    return null;
  }

  // Evidence check
  if (
    !Array.isArray(value.evidence.items) ||
    !value.evidence.items.every(
      (item) =>
        isRecord(item) &&
        isString(item.evidenceId) &&
        isString(item.sourceRef) &&
        isString(item.observedAt) &&
        ["live", "recent", "stale", "historical"].includes(item.freshness as string) &&
        ["system_of_record", "canonical", "derived", "user_supplied"].includes(
          item.authority as string
        ) &&
        (item.role === undefined || isString(item.role)) &&
        isBoolean(item.redacted)
    )
  ) {
    return null;
  }

  // Canonical Spine truth anchor — optional; when present it must be the
  // tenant-checked Neon row, never a cache replica.
  if (value.canonicalSpine !== undefined && value.canonicalSpine !== null) {
    const spine = value.canonicalSpine;
    if (
      !isRecord(spine) ||
      spine.plane !== "neon" ||
      spine.role !== "canonical_fact" ||
      !isString(spine.tenantId) ||
      !isString(spine.entityId) ||
      !isRecord(spine.record) ||
      !isString(spine.queriedAt)
    ) {
      return null;
    }
  }

  if (value.evidence.aiOutputs !== undefined) {
    if (
      !Array.isArray(value.evidence.aiOutputs) ||
      !value.evidence.aiOutputs.every(
        (ai) =>
          isRecord(ai) &&
          isString(ai.outputId) &&
          isString(ai.model) &&
          isString(ai.purpose) &&
          isString(ai.summary) &&
          isString(ai.observedAt) &&
          isNumber(ai.confidence) &&
          isBoolean(ai.governed)
      )
    ) {
      return null;
    }
  }

  // Policy check
  if (value.policy.allowedScopes !== undefined) {
    if (
      !Array.isArray(value.policy.allowedScopes) ||
      !value.policy.allowedScopes.every((scope) => ALLOWED_CONTEXT_SCOPES.has(scope as string))
    ) {
      return null;
    }
  }

  // Freshness check
  if (
    !isString(value.freshness.status) ||
    !Array.isArray(value.freshness.sources) ||
    !value.freshness.sources.every(
      (src) =>
        isRecord(src) &&
        isString(src.sourceRef) &&
        isString(src.observedAt) &&
        ["live", "recent", "stale", "unknown"].includes(src.status as string)
    )
  ) {
    return null;
  }

  // Uncertainty check
  if (
    !Array.isArray(value.uncertainty.items) ||
    !isNumber(value.uncertainty.unresolvedLinkCount) ||
    !value.uncertainty.items.every(
      (unc) =>
        isRecord(unc) &&
        isString(unc.code) &&
        isString(unc.summary) &&
        isStringArray(unc.sourceRefs)
    )
  ) {
    return null;
  }

  // Principal check
  if (
    !isString(value.contextId) ||
    !isString(value.tenantId) ||
    !isString(value.principal.principalId) ||
    !isString(value.principal.sessionId) ||
    !isOptionalString(value.principal.workspaceId) ||
    !isStringArray(value.principal.roles) ||
    !isStringArray(value.principal.permissions)
  ) {
    return null;
  }

  // Capabilities check
  if (
    !Array.isArray(value.capabilities) ||
    !value.capabilities.every(
      (capability) =>
        isRecord(capability) &&
        isString(capability.capabilityId) &&
        isBoolean(capability.allowed) &&
        isString(capability.reason) &&
        isBoolean(capability.requiresApproval)
    )
  ) {
    return null;
  }

  // Selection check
  if (
    !isString(value.selection.entityId) ||
    !isOptionalString(value.selection.entityType) ||
    !isRecord(value.selection.fields)
  ) {
    return null;
  }

  // ReturnState check
  if (
    !isString(value.returnState.route) ||
    !isOptionalString(value.returnState.projectionId) ||
    !isOptionalString(value.returnState.selectionId) ||
    !isOptionalString(value.returnState.ownerId) ||
    (value.returnState.owner !== undefined &&
      (!isRecord(value.returnState.owner) ||
        !isString(value.returnState.owner.kind) ||
        !isString(value.returnState.owner.id)))
  ) {
    return null;
  }

  if (!isString(value.expiresAt)) {
    return null;
  }

  if (value.receipt !== undefined) {
    if (
      !isRecord(value.receipt) ||
      (value.receipt.configSha !== null && !isString(value.receipt.configSha)) ||
      !["compiled", "legacy", "unknown"].includes(value.receipt.configAuthority as string) ||
      !isString(value.receipt.policyId) ||
      !isString(value.receipt.policyVersion) ||
      !isString(value.receipt.assembledAt) ||
      !Array.isArray(value.receipt.sourceRefs) ||
      !value.receipt.sourceRefs.every((ref) => isString(ref))
    ) {
      return null;
    }
  }

  if (value.workRoot !== undefined && value.workRoot !== null) {
    if (
      !isRecord(value.workRoot) ||
      !isString(value.workRoot.workId) ||
      !isString(value.workRoot.title) ||
      !isString(value.workRoot.status) ||
      value.workRoot.source !== "spine_work_item"
    ) {
      return null;
    }
  }

  if (value.ranking !== undefined) {
    if (
      !isRecord(value.ranking) ||
      (value.ranking.rank !== undefined && typeof value.ranking.rank !== "number") ||
      typeof value.ranking.score !== "number" ||
      !Array.isArray(value.ranking.contributions) ||
      !Array.isArray(value.ranking.missing) ||
      !Array.isArray(value.ranking.conflicts) ||
      !isRecord(value.ranking.bounded) ||
      !isString(value.ranking.evaluatedAt)
    ) {
      return null;
    }
  }

  return value as unknown as ActiveContextBundle;
}
