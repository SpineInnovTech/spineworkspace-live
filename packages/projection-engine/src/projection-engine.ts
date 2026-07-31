// ═══════════════════════════════════════════════════════════════════════════════
// Projection Engine — The Sole Composition Layer
//
// This is the ONLY component that produces a SharedWorkbench.
// It reads from the Adaptive Spine, IQ Hub, and Capability Fabric,
// and composes the single operational surface where Human and Twin collaborate.
//
// Ownership: packages/projection-engine
// Prohibited: No other package may produce SharedWorkbench shapes.
// ═══════════════════════════════════════════════════════════════════════════════

import type {
  ProjectionRequest,
  ProjectionResponse,
  SharedWorkbench,
  SpineEntity,
  Signal,
  WorkbenchProvenance,
  WorkbenchUser,
  TimelineEvent,
  MemoryRecord,
  KnowledgeContext,
  AvailableAction,
  TwinContext,
} from "./types";

import { EntityAssembler } from "./assemblers/entity-assembler";
import { RelationshipResolver } from "./resolvers/relationship-resolver";
import { CapabilityResolver } from "./resolvers/capability-resolver";
import { ReadinessCalculator } from "./resolvers/readiness-calculator";
import { KnowledgeEnricher } from "./enrichers/knowledge-enricher";
import { SignalEnricher } from "./enrichers/signal-enricher";
import { AIProjectionEnricher } from "./enrichers/ai-projection-enricher";
import { GovernanceEvaluator } from "./evaluators/governance-evaluator";

/**
 * Projection Engine — The composition layer that transforms the Adaptive Spine
 * into the Shared Workbench.
 *
 * Canonical data flow:
 *   Adaptive Spine → Projection Engine → Shared Workbench → Human + Twin
 *
 * This is the only component that knows how to compose the Spine's distributed
 * canonical state into the single operational surface where Human and Twin collaborate.
 */
export class ProjectionEngine {
  private entityAssembler: EntityAssembler;
  private relationshipResolver: RelationshipResolver;
  private capabilityResolver: CapabilityResolver;
  private readinessCalculator: ReadinessCalculator;
  private knowledgeEnricher: KnowledgeEnricher;
  private signalEnricher: SignalEnricher;
  private aiProjectionEnricher: AIProjectionEnricher;
  private governanceEvaluator: GovernanceEvaluator;

  constructor(env: any) {
    this.entityAssembler = new EntityAssembler(env);
    this.relationshipResolver = new RelationshipResolver(env);
    this.capabilityResolver = new CapabilityResolver(env);
    this.readinessCalculator = new ReadinessCalculator(env);
    this.knowledgeEnricher = new KnowledgeEnricher(env);
    this.signalEnricher = new SignalEnricher(env);
    this.aiProjectionEnricher = new AIProjectionEnricher(env);
    this.governanceEvaluator = new GovernanceEvaluator(env);
  }

  /**
   * Compose a department-specific Shared Workbench from the Adaptive Spine.
   * This is the primary entry point for the BFF /api/v1/workspace/projection/:dept endpoint.
   */
  async compose(request: ProjectionRequest): Promise<ProjectionResponse> {
    const startTime = Date.now();
    try {
      // 1. ASSEMBLE — Get canonical entities from Spine
      const entities = await this.entityAssembler.assemble(request);

      // 2. RESOLVE — Build relationship graph
      const relationships = await this.relationshipResolver.resolve(entities, request);

      // 2.5 AI PROJECTION — Enrich entities with AI insights
      const aiProjections = await this.aiProjectionEnricher.enrich(entities, request);

      // 3. ENRICH — Knowledge, Signals, Capabilities, Governance (parallel)
      const { topic_summaries, learnings, conversations } = await this.knowledgeEnricher.enrich(
        entities,
        request
      );
      const signals = await this.signalEnricher.enrich(entities, request);
      const resolvedCapabilities = await this.capabilityResolver.resolve(request);
      const governanceDecisions = await this.governanceEvaluator.evaluate(
        resolvedCapabilities,
        request
      );

      // 4. READINESS — Department operational readiness
      const readiness = await this.readinessCalculator.calculate(
        entities,
        signals as any[],
        request
      );

      // 5. ACTIONS — Derive available actions from capabilities + governance
      const actions = this.deriveAvailableActions(
        resolvedCapabilities as any[],
        governanceDecisions as any[]
      );

      // 6. TIMELINE — Build entity timeline from Spine
      const timeline = this.buildTimeline(entities as any[]);

      // 7. MEMORY — Assemble memory from Knowledge
      const memory = this.assembleMemory(learnings, conversations);

      // 8. TWIN CONTEXT — Compose Twin-facing projection
      const twinContext = this.composeTwinContext({
        department: request.department,
        domain: this.departmentToDomain(request.department),
        entities: entities as any[],
        relationships: relationships as any[],
        signals: signals as any[],
        memory,
        knowledge: {
          topic_summaries,
          learnings,
          recent_conversations: conversations,
          embeddings_available: true,
        },
        recent_proposals: [],
        active_capabilities: resolvedCapabilities as any[],
        governance_summary: governanceDecisions as any[],
      });

      // 9. PROVENANCE — Track data lineage
      const provenance: WorkbenchProvenance = {
        spine_read_at: new Date().toISOString(),
        knowledge_read_at: new Date().toISOString(),
        signals_read_at: new Date().toISOString(),
        composed_at: new Date().toISOString(),
        projection_version: "1.0.0",
        source_tenants: [request.tenant_id],
        entity_counts: this.countEntitiesByType(entities as any[]),
        signal_counts: this.countSignalsBySeverity(signals as any[]),
        knowledge_topics: topic_summaries.length,
        compose_duration_ms: Date.now() - startTime,
        cache_hits: [],
        cache_misses: [],
      };

      // 10. COMPOSE — Build the Shared Workbench (the ONLY output)
      const workbench: SharedWorkbench = {
        workspace_id: request.tenant_id,
        tenant_id: request.tenant_id,
        department: request.department,
        domain: this.departmentToDomain(request.department),
        user: undefined, // Set by BFF after auth resolution
        entities: this.groupEntitiesByType(entities as any[]),
        relationships: relationships as any[],
        timeline,
        memory,
        knowledge: {
          topic_summaries,
          learnings,
          recent_conversations: conversations,
          embeddings_available: true,
        },
        signals: signals as any[],
        capabilities: resolvedCapabilities as any[],
        governance: governanceDecisions as any[],
        actions,
        twinContext,
        readiness: readiness as any,
        provenance,
        composed_at: new Date().toISOString(),
        composed_by: "projection-engine",
        projection_version: "1.0.0",
      };

      return { workbench, metadata: provenance };
    } catch (error) {
      console.error("[ProjectionEngine] Composition failed:", error);
      throw error;
    }
  }

  /**
   * Compose morning context projection (for /desk).
   * Returns a focused view of the workbench for daily standup.
   */
  async morningContext(request: ProjectionRequest): Promise<any> {
    const response = await this.compose({
      ...request,
      include: {
        ...request.include,
        signals: true,
        knowledge: true,
        capabilities: true,
        governance: true,
      },
    });
    const workbench = response.workbench;
    return {
      signals: workbench.signals.filter((s) => s.severity === "critical" || s.severity === "high"),
      agenda: [],
      commitments: [],
      renewals: workbench.signals.filter((s) => s.category === "renewal"),
      proposalsPending: workbench.twinContext.recent_proposals.length,
      proposalsPreview: workbench.twinContext.recent_proposals.slice(0, 3),
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Compose Entity 360 projection.
   * Returns a comprehensive view of a single entity.
   */
  async entity360(request: ProjectionRequest & { entityId: string }): Promise<any> {
    const entities = await this.entityAssembler.assemble({
      ...request,
      include: { entities: true },
    });
    const entity = entities.find((e) => e.id === request.entityId);
    const signals = await this.signalEnricher.enrich(entity ? [entity] : [], request);
    const knowledge = await this.knowledgeEnricher.enrich(entity ? [entity] : [], request);
    return {
      spine: entity || { id: request.entityId, status: "not_found" },
      memory: [...knowledge.topic_summaries, ...knowledge.learnings],
      signals,
      twinInsight: null,
      assembledAt: new Date().toISOString(),
    };
  }

  /**
   * Compose inbox projection.
   * Returns prioritized items for the user's attention.
   */
  async inbox(request: ProjectionRequest): Promise<any> {
    const response = await this.compose({
      ...request,
      include: {
        ...request.include,
        entities: true,
        signals: true,
        knowledge: true,
        actions: true,
      },
    });
    const workbench = response.workbench;
    const items = [
      ...(workbench.entities.get("task")?.map((t) => ({ type: "task", ...(t as any) })) || []),
      ...workbench.signals
        .filter((s) => s.severity === "critical" || s.severity === "high")
        .map((s) => ({ type: "signal", ...(s as any) })),
      ...workbench.twinContext.recent_proposals.map((p) => ({ type: "proposal", ...(p as any) })),
    ].sort(
      (a: any, b: any) =>
        new Date(b.updated_at || b.timestamp || 0).getTime() -
        new Date(a.updated_at || a.timestamp || 0).getTime()
    );
    return { items, total: items.length, unread: items.filter((i) => !i.read).length };
  }

  // ─── Private Helpers ──────────────────────────────────────────────────────

  private departmentToDomain(department: string): string {
    const map: Record<string, string> = {
      CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
      SALES: "SALES",
      REVOPS: "REVOPS",
      MARKETING: "MARKETING",
      PRODUCT_ENGINEERING: "PRODUCT_ENGINEERING",
      FINANCE: "FINANCE",
      SERVICE: "SERVICE",
      PROCUREMENT: "PROCUREMENT",
      BIZOPS: "BIZOPS",
      PERSONAL: "PERSONAL",
    };
    return map[department] || "BIZOPS";
  }

  private groupEntitiesByType(entities: SpineEntity[]): Map<string, SpineEntity[]> {
    const map = new Map<string, SpineEntity[]>();
    for (const entity of entities) {
      const arr = map.get(entity.entity_type) || [];
      arr.push(entity);
      map.set(entity.entity_type, arr);
    }
    return map;
  }

  private countEntitiesByType(entities: SpineEntity[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const entity of entities) {
      counts[entity.entity_type] = (counts[entity.entity_type] || 0) + 1;
    }
    return counts;
  }

  private countSignalsBySeverity(signals: any[]): Record<string, number> {
    const counts: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const signal of signals) {
      counts[signal.severity] = (counts[signal.severity] || 0) + 1;
    }
    return counts;
  }

  private deriveAvailableActions(capabilities: any[], governance: any[]): AvailableAction[] {
    const actions: AvailableAction[] = [];
    for (const cap of capabilities) {
      const gov = governance.find((g) => g.capability_id === cap.id);
      if (cap.status === "active" && gov?.decision === "allowed") {
        actions.push({
          id: `action_${cap.id}`,
          capability_id: cap.id,
          label: cap.name,
          description: cap.description,
          type: "button",
          requires_approval: false,
        });
      }
    }
    return actions;
  }

  private buildTimeline(entities: SpineEntity[]): TimelineEvent[] {
    const events: TimelineEvent[] = [];
    for (const entity of entities) {
      events.push({
        id: `timeline_${entity.id}`,
        type: entity.entity_type,
        title: entity.name,
        entity_id: entity.id,
        entity_type: entity.entity_type,
        timestamp: entity.updated_at || entity.created_at,
        metadata: entity.metadata,
      });
    }
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  private assembleMemory(learnings: any[], conversations: any[]): MemoryRecord[] {
    const memory: MemoryRecord[] = [];
    for (const l of learnings) {
      memory.push({
        id: l.id,
        type: "learning",
        topic: l.topic,
        content: l.pattern,
        confidence: l.confidence,
        source_entities: l.source_entities || [],
        created_at: l.last_validated || new Date().toISOString(),
        last_validated: l.last_validated || new Date().toISOString(),
      });
    }
    for (const c of conversations) {
      memory.push({
        id: c.id,
        type: "conversation",
        topic: c.topic,
        content: c.summary,
        confidence: 0.8,
        source_entities: [],
        created_at: c.timestamp,
        last_validated: c.timestamp,
      });
    }
    return memory;
  }

  private composeTwinContext(params: {
    department: string;
    domain: string;
    entities: SpineEntity[];
    relationships: any[];
    signals: any[];
    memory: MemoryRecord[];
    knowledge: KnowledgeContext;
    recent_proposals: any[];
    active_capabilities: any[];
    governance_summary: any[];
  }): TwinContext {
    return {
      department: params.department,
      domain: params.domain,
      entities: params.entities,
      relationships: params.relationships,
      signals: params.signals,
      memory: params.memory,
      knowledge: params.knowledge,
      recent_proposals: params.recent_proposals,
      active_capabilities: params.active_capabilities,
      governance_summary: params.governance_summary,
    };
  }
}

export type { ProjectionRequest, ProjectionResponse, SharedWorkbench } from "./types";
