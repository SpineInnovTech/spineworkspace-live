import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { ResolvedProjectionProfile } from "@integratewise/workbench-config";

import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

const isString = (value: unknown): value is string => typeof value === "string";
const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";
const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isString);
const isOptionalString = (value: unknown) => value === undefined || isString(value);
const isRecordOfNumbers = (value: unknown) =>
  isRecord(value) && Object.values(value).every(isNumber);

function isWorkView(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.label) &&
    isString(value.path) &&
    ["table", "board", "calendar", "dashboard", "canvas", "feed"].includes(value.kind as string) &&
    isString(value.entity) &&
    isString(value.description)
  );
}

function isBinding(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.execution)) return false;
  const execution = value.execution;
  return (
    isString(value.id) &&
    isString(value.label) &&
    isString(value.description) &&
    isOptionalString(value.capabilityRef) &&
    (value.trigger === undefined ||
      ["manual", "signal", "schedule", "event"].includes(value.trigger as string)) &&
    (execution.kind === "descriptor" ||
      (execution.kind === "executable_binding" && isString(execution.bindingRef)))
  );
}

function isInteractionControl(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const expectedLabels: Record<string, string> = {
    "store-in-spine": "Store in Spine",
    "ask-twin": "Ask your Twin",
    "assign-twin": "Assign your Twin",
    "approve-twin-action": "Approve Twin's Action",
  };
  return (
    isString(value.id) &&
    value.label === expectedLabels[value.id] &&
    isOptionalString(value.proposalId)
  );
}

export function parseResolvedProjectionProfile(value: unknown): ResolvedProjectionProfile | null {
  if (
    !isRecord(value) ||
    !["configured", "invalid_view", "forbidden_view", "shared_surface", "unconfigured"].includes(
      value.status as string
    ) ||
    !(value.projectionId === null || isString(value.projectionId)) ||
    !isRecord(value.dimensions) ||
    !isRecord(value.navigation) ||
    !isRecord(value.contextLimits) ||
    !isRecord(value.interactionPolicy)
  ) {
    return null;
  }
  const dimensions = value.dimensions;
  const navigation = value.navigation;
  const limits = value.contextLimits;
  const interaction = value.interactionPolicy;
  const commonItem = (item: unknown) =>
    isRecord(item) &&
    isString(item.id) &&
    isString(item.label) &&
    isString(item.href) &&
    isString(item.requiredPermission);
  const platformItem = (item: unknown) =>
    commonItem(item) && isRecord(item) && item.owner === "apps/platform";
  const field = (item: unknown) =>
    isRecord(item) &&
    isString(item.id) &&
    isString(item.label) &&
    isString(item.type) &&
    isBoolean(item.visible);
  const valid =
    [
      dimensions.tenantId,
      dimensions.workspaceId,
      dimensions.principalId,
      dimensions.hostname,
      dimensions.policySnapshotId,
    ].every(isString) &&
    isStringArray(dimensions.roleIds) &&
    isStringArray(dimensions.departmentIds) &&
    (dimensions.industryId === null || isString(dimensions.industryId)) &&
    (dimensions.activeEntityId === null || isString(dimensions.activeEntityId)) &&
    (dimensions.activeWorkId === null || isString(dimensions.activeWorkId)) &&
    Array.isArray(navigation.common) &&
    navigation.common.every(commonItem) &&
    Array.isArray(navigation.work) &&
    navigation.work.every(isWorkView) &&
    Array.isArray(navigation.platform) &&
    navigation.platform.every(platformItem) &&
    (value.selectedView === null || isWorkView(value.selectedView)) &&
    Array.isArray(value.fieldVisibility) &&
    value.fieldVisibility.every(field) &&
    [
      limits.maxEntities,
      limits.maxRelationships,
      limits.relationshipDepth,
      limits.maxFields,
      limits.maxContextBytes,
    ].every(isNumber) &&
    isStringArray(value.capabilities) &&
    [value.skills, value.agents, value.workflows, value.pipelines].every(
      (items) => Array.isArray(items) && items.every(isBinding)
    ) &&
    interaction.placement === "contextual" &&
    interaction.globalSticky === false &&
    ["silent", "material_signal"].includes(interaction.twinState as string) &&
    Array.isArray(interaction.controls) &&
    interaction.controls.every(isInteractionControl);
  return valid ? (value as unknown as ResolvedProjectionProfile) : null;
}

function isEntityProvenance(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.source_tool_id) &&
    isString(value.source_tool_name) &&
    isString(value.raw_id) &&
    isString(value.synced_at) &&
    isNumber(value.confidence)
  );
}

function isEntity(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.entity_type) &&
    isString(value.name) &&
    isOptionalString(value.status) &&
    isRecord(value.metadata) &&
    isOptionalString(value.source_tool) &&
    isOptionalString(value.source_id) &&
    isString(value.tenant_id) &&
    isString(value.created_at) &&
    isString(value.updated_at) &&
    (value.provenance === undefined ||
      value.provenance === null ||
      isEntityProvenance(value.provenance))
  );
}

function isRelationship(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.source_entity_id) &&
    isString(value.target_entity_id) &&
    isString(value.relationship_type) &&
    isNumber(value.strength) &&
    ["spine", "knowledge", "signal", "manual"].includes(value.source as string) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isTimeline(value: unknown): boolean {
  return (
    isRecord(value) &&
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

function isMemory(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.id) &&
    ["conversation", "learning", "pattern", "insight", "decision"].includes(value.type as string) &&
    isString(value.topic) &&
    isString(value.content) &&
    isNumber(value.confidence) &&
    isStringArray(value.source_entities) &&
    isString(value.created_at) &&
    isString(value.last_validated)
  );
}

function isKnowledge(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const topic = (item: unknown) =>
    isRecord(item) &&
    isString(item.id) &&
    isString(item.topic) &&
    isString(item.summary) &&
    isNumber(item.confidence) &&
    isStringArray(item.source_entities) &&
    isStringArray(item.related_topics) &&
    isString(item.last_updated) &&
    isNumber(item.conversation_count);
  const learning = (item: unknown) =>
    isRecord(item) &&
    isString(item.id) &&
    isString(item.topic) &&
    isString(item.pattern) &&
    isNumber(item.confidence) &&
    isNumber(item.evidence_count) &&
    isStringArray(item.source_entities) &&
    isString(item.last_validated);
  const conversation = (item: unknown) =>
    isRecord(item) &&
    isString(item.id) &&
    isString(item.topic) &&
    isStringArray(item.participants) &&
    isString(item.summary) &&
    isStringArray(item.key_decisions) &&
    isStringArray(item.action_items) &&
    isString(item.timestamp) &&
    isString(item.source);
  return (
    Array.isArray(value.topic_summaries) &&
    value.topic_summaries.every(topic) &&
    Array.isArray(value.learnings) &&
    value.learnings.every(learning) &&
    Array.isArray(value.recent_conversations) &&
    value.recent_conversations.every(conversation) &&
    isBoolean(value.embeddings_available)
  );
}

function isSignal(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const signalAction = (action: unknown) =>
    isRecord(action) &&
    ["acknowledge", "dismiss", "investigate", "delegate", "create_task"].includes(
      action.type as string
    ) &&
    isString(action.label) &&
    (action.payload === undefined || isRecord(action.payload));
  return (
    isString(value.id) &&
    isString(value.entity_id) &&
    isString(value.entity_type) &&
    isString(value.category) &&
    ["critical", "high", "medium", "low"].includes(value.severity as string) &&
    isString(value.title) &&
    isString(value.description) &&
    isString(value.source) &&
    isString(value.timestamp) &&
    (value.metadata === undefined || isRecord(value.metadata)) &&
    (value.actions === undefined ||
      (Array.isArray(value.actions) && value.actions.every(signalAction))) &&
    (value.read === undefined || isBoolean(value.read))
  );
}

function isCapability(value: unknown): boolean {
  return (
    isRecord(value) &&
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

function isGovernance(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.capability_id) &&
    ["allowed", "approval_required", "denied", "escalated"].includes(value.decision as string) &&
    isString(value.reason) &&
    isOptionalString(value.approver) &&
    isOptionalString(value.expires_at) &&
    (value.conditions === undefined || isStringArray(value.conditions))
  );
}

function isAction(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const parameter = (item: unknown) =>
    isRecord(item) &&
    isString(item.name) &&
    ["string", "number", "boolean", "select"].includes(item.type as string) &&
    isString(item.label) &&
    isBoolean(item.required) &&
    (item.options === undefined || isStringArray(item.options));
  const owner = (item: unknown) =>
    isRecord(item) &&
    ["section", "record", "selection", "signal", "canvas"].includes(item.kind as string) &&
    isString(item.id) &&
    isString(item.entity_id) &&
    isString(item.entity_type);
  return (
    isString(value.id) &&
    isString(value.capability_id) &&
    isString(value.label) &&
    isString(value.description) &&
    ["button", "menu", "inline", "bulk"].includes(value.type as string) &&
    isBoolean(value.requires_approval) &&
    isString(value.binding_id) &&
    owner(value.owner) &&
    isString(value.objective) &&
    isString(value.risk) &&
    (value.parameters === undefined ||
      (Array.isArray(value.parameters) && value.parameters.every(parameter))) &&
    (value.metadata === undefined || isRecord(value.metadata))
  );
}

function isProposal(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const proposalAction = (action: unknown) =>
    isRecord(action) &&
    ["approve", "reject", "modify"].includes(action.type as string) &&
    isString(action.label) &&
    (action.payload === undefined || isRecord(action.payload));
  const owner = (item: unknown) =>
    isRecord(item) &&
    ["section", "record", "selection", "signal", "canvas"].includes(item.kind as string) &&
    isString(item.id);
  return (
    isString(value.id) &&
    isString(value.type) &&
    isString(value.title) &&
    isString(value.description) &&
    ["pending", "approved", "rejected", "expired"].includes(value.status as string) &&
    isString(value.created_by) &&
    isString(value.created_at) &&
    isString(value.expires_at) &&
    owner(value.owner) &&
    isString(value.entity_id) &&
    isString(value.entity_type) &&
    isString(value.capability_id) &&
    isString(value.action_id) &&
    (value.metadata === undefined || isRecord(value.metadata)) &&
    (value.actions === undefined ||
      (Array.isArray(value.actions) && value.actions.every(proposalAction)))
  );
}

function isReadiness(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const state = (candidate: unknown) =>
    ["off", "adding", "seeded", "live"].includes(candidate as string);
  const bucket = (item: unknown) =>
    isRecord(item) &&
    isString(item.capability) &&
    state(item.state) &&
    [item.score, item.coverage, item.completeness, item.freshness, item.confidence].every(
      isNumber
    ) &&
    isStringArray(item.blockers);
  return (
    isString(value.department) &&
    isNumber(value.overall_score) &&
    state(value.overall_state) &&
    Array.isArray(value.buckets) &&
    value.buckets.every(bucket) &&
    isString(value.calculated_at)
  );
}

function isComposeProvenance(value: unknown): boolean {
  return (
    isRecord(value) &&
    [
      value.spine_read_at,
      value.knowledge_read_at,
      value.signals_read_at,
      value.composed_at,
      value.projection_version,
    ].every(isString) &&
    isStringArray(value.source_tenants) &&
    isRecordOfNumbers(value.entity_counts) &&
    isRecordOfNumbers(value.signal_counts) &&
    isNumber(value.knowledge_topics) &&
    isNumber(value.compose_duration_ms) &&
    isStringArray(value.cache_hits) &&
    isStringArray(value.cache_misses)
  );
}

function isTwinContext(value: unknown): boolean {
  return (
    isRecord(value) &&
    isString(value.department) &&
    isString(value.domain) &&
    Array.isArray(value.entities) &&
    value.entities.every(isEntity) &&
    Array.isArray(value.relationships) &&
    value.relationships.every(isRelationship) &&
    Array.isArray(value.signals) &&
    value.signals.every(isSignal) &&
    Array.isArray(value.memory) &&
    value.memory.every(isMemory) &&
    isKnowledge(value.knowledge) &&
    Array.isArray(value.recent_proposals) &&
    value.recent_proposals.every(isProposal) &&
    Array.isArray(value.active_capabilities) &&
    value.active_capabilities.every(isCapability) &&
    Array.isArray(value.governance_summary) &&
    value.governance_summary.every(isGovernance)
  );
}

export function parseAuthorizedProjectionPayload(
  value: unknown
): AuthorizedProjectionPayload | null {
  if (!isRecord(value) || !isRecord(value.workbench) || !isRecord(value.metadata)) return null;
  const workbench = value.workbench;
  const profile = parseResolvedProjectionProfile(workbench.profile);
  const entitiesValid =
    isRecord(workbench.entities) &&
    Object.values(workbench.entities).every(
      (entities) => Array.isArray(entities) && entities.every(isEntity)
    );
  const valid =
    isString(workbench.tenant_id) &&
    isString(workbench.workspace_id) &&
    isString(workbench.projection_id) &&
    isString(workbench.department) &&
    isString(workbench.domain) &&
    Boolean(profile) &&
    entitiesValid &&
    Array.isArray(workbench.relationships) &&
    workbench.relationships.every(isRelationship) &&
    Array.isArray(workbench.timeline) &&
    workbench.timeline.every(isTimeline) &&
    Array.isArray(workbench.memory) &&
    workbench.memory.every(isMemory) &&
    isKnowledge(workbench.knowledge) &&
    Array.isArray(workbench.signals) &&
    workbench.signals.every(isSignal) &&
    Array.isArray(workbench.capabilities) &&
    workbench.capabilities.every(isCapability) &&
    Array.isArray(workbench.governance) &&
    workbench.governance.every(isGovernance) &&
    Array.isArray(workbench.actions) &&
    workbench.actions.every(isAction) &&
    isTwinContext(workbench.twinContext) &&
    isReadiness(workbench.readiness) &&
    isComposeProvenance(workbench.provenance) &&
    isString(workbench.composed_at) &&
    isString(workbench.composed_by) &&
    isString(workbench.projection_version) &&
    isComposeProvenance(value.metadata);
  return valid ? (value as unknown as AuthorizedProjectionPayload) : null;
}

export function parseActiveContextBundle(value: unknown): ActiveContextBundle | null {
  if (
    !isRecord(value) ||
    !isRecord(value.principal) ||
    !isRecord(value.projection) ||
    !isRecord(value.selection) ||
    !isRecord(value.evidence) ||
    !isRecord(value.freshness) ||
    !isRecord(value.uncertainty) ||
    !isRecord(value.returnState)
  ) {
    return null;
  }
  const valid =
    isString(value.contextId) &&
    isString(value.tenantId) &&
    isString(value.principal.principalId) &&
    isString(value.principal.sessionId) &&
    isStringArray(value.principal.roles) &&
    isStringArray(value.principal.permissions) &&
    isString(value.projection.projectionId) &&
    isOptionalString(value.projection.viewId) &&
    isStringArray(value.projection.requestedScopes) &&
    isString(value.selection.entityId) &&
    isOptionalString(value.selection.entityType) &&
    isRecord(value.selection.fields) &&
    Array.isArray(value.evidence.items) &&
    value.evidence.items.every(
      (item) =>
        isRecord(item) &&
        isString(item.evidenceId) &&
        isString(item.sourceRef) &&
        isString(item.observedAt) &&
        ["live", "recent", "stale", "historical"].includes(item.freshness as string) &&
        ["system_of_record", "canonical", "derived", "user_supplied"].includes(
          item.authority as string
        ) &&
        isBoolean(item.redacted)
    ) &&
    Array.isArray(value.capabilities) &&
    value.capabilities.every(
      (capability) =>
        isRecord(capability) &&
        isString(capability.capabilityId) &&
        isBoolean(capability.allowed) &&
        isString(capability.reason) &&
        isBoolean(capability.requiresApproval)
    ) &&
    isString(value.freshness.status) &&
    Array.isArray(value.freshness.sources) &&
    Array.isArray(value.uncertainty.items) &&
    isNumber(value.uncertainty.unresolvedLinkCount) &&
    isString(value.returnState.route) &&
    isOptionalString(value.returnState.projectionId) &&
    isOptionalString(value.returnState.selectionId) &&
    isString(value.returnState.ownerId) &&
    isString(value.expiresAt);
  return valid ? (value as unknown as ActiveContextBundle) : null;
}
