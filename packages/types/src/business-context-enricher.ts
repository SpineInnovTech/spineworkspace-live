/**
 * Business Context Enricher
 * 
 * Uses the Universal Semantic Field System to provide rich business context
 * for AI reasoning and decision-making. Transforms raw field values into
 * Business Context with provenance, temporal history, and semantic meaning.
 */

import type { 
  SemanticFieldValue, 
  TemporalValue, 
  DerivedFieldDefinition,
  KPIDefinition,
  GoalDefinition 
} from "./merge-fields";
import { 
  DERIVED_FIELD_REGISTRY, 
  KPI_REGISTRY, 
  GOAL_REGISTRY,
  calculateDerivedFields,
  calculateKPIContributions 
} from "./merge-fields";

/**
 * Enriched entity with full semantic context.
 */
export interface EnrichedEntity {
  /** The original entity data */
  entity: Record<string, unknown>;
  /** Provenance metadata for each field */
  provenance: Record<string, SemanticFieldValue>;
  /** Temporal history for fields that change over time */
  temporal_history: Record<string, TemporalValue[]>;
  /** Semantic context organized by field families */
  semantic_context: SemanticContext;
  /** How this entity contributes to KPIs */
  kpi_contributions: KPIContribution[];
  /** Progress toward goals */
  goal_progress: GoalProgress[];
  /** Derived fields calculated from raw data */
  derived_fields: Record<string, unknown>;
}

/**
 * Semantic context organized by field families.
 */
export interface SemanticContext {
  /** Identity fields (id, name, email, etc.) */
  identity: Record<string, unknown>;
  /** Classification fields (type, category, status, etc.) */
  classification: Record<string, unknown>;
  /** Ownership fields (owner, assignee, manager, etc.) */
  ownership: Record<string, unknown>;
  /** Financial fields (amount, price, revenue, etc.) */
  financial: Record<string, unknown>;
  /** Temporal fields (dates, times, deadlines, etc.) */
  temporal: Record<string, unknown>;
  /** Relationship fields (parent, child, account, etc.) */
  relationships: Record<string, unknown>;
  /** Operational fields (status, health, progress, etc.) */
  operational: Record<string, unknown>;
  /** Evidence fields (source, provenance, confidence, etc.) */
  evidence: Record<string, unknown>;
}

/**
 * KPI contribution from an entity.
 */
export interface KPIContribution {
  /** KPI identifier */
  kpi_id: string;
  /** KPI name */
  kpi_name: string;
  /** Contribution value from this entity */
  contribution_value: number;
  /** KPI target value */
  target: number;
  /** Achievement percentage (contribution / target * 100) */
  achievement_percentage: number;
}

/**
 * Goal progress from an entity.
 */
export interface GoalProgress {
  /** Goal identifier */
  goal_id: string;
  /** Goal name */
  goal_name: string;
  /** Progress percentage toward goal */
  progress_percentage: number;
  /** Contributing KPIs */
  contributing_kpis: string[];
}

/**
 * Business Context Enricher
 * 
 * Transforms raw field values into Business Context by:
 * 1. Classifying fields by semantic role
 * 2. Adding provenance metadata
 * 3. Tracking temporal history
 * 4. Calculating derived fields
 * 5. Computing KPI contributions
 * 6. Assessing goal progress
 */
export class BusinessContextEnricher {
  private derivedFieldRegistry: DerivedFieldDefinition[];
  private kpiRegistry: KPIDefinition[];
  private goalRegistry: GoalDefinition[];

  constructor(
    derivedFieldRegistry: DerivedFieldDefinition[] = DERIVED_FIELD_REGISTRY,
    kpiRegistry: KPIDefinition[] = KPI_REGISTRY,
    goalRegistry: GoalDefinition[] = GOAL_REGISTRY
  ) {
    this.derivedFieldRegistry = derivedFieldRegistry;
    this.kpiRegistry = kpiRegistry;
    this.goalRegistry = goalRegistry;
  }

  /**
   * Enrich an entity with full semantic context.
   */
  enrichEntity(
    entity: Record<string, unknown>,
    provenance: Record<string, SemanticFieldValue> = {},
    temporalHistory: Record<string, TemporalValue[]> = {}
  ): EnrichedEntity {
    // Calculate derived fields
    const derivedFields = this.calculateDerivedFields(entity);

    // Merge derived fields with original entity for KPI calculations
    const entityWithDerived = { ...entity, ...derivedFields };

    return {
      entity,
      provenance,
      temporal_history: temporalHistory,
      semantic_context: this.buildSemanticContext(entity, provenance),
      kpi_contributions: this.calculateKPIContributions(entityWithDerived),
      goal_progress: this.calculateGoalProgress(entityWithDerived),
      derived_fields: derivedFields,
    };
  }

  /**
   * Build semantic context for AI reasoning.
   * Classifies fields by their semantic role in the business context.
   */
  private buildSemanticContext(
    entity: Record<string, unknown>,
    provenance: Record<string, SemanticFieldValue>
  ): SemanticContext {
    const context: SemanticContext = {
      identity: {},
      classification: {},
      ownership: {},
      financial: {},
      temporal: {},
      relationships: {},
      operational: {},
      evidence: {},
    };

    // Classify fields by semantic role
    for (const [field, value] of Object.entries(entity)) {
      const meta = provenance[field];
      
      // Skip internal fields
      if (field.startsWith("_")) continue;

      // Classify based on field name patterns and semantic role
      if (this.isIdentityField(field)) {
        context.identity[field] = value;
      } else if (this.isClassificationField(field)) {
        context.classification[field] = value;
      } else if (this.isOwnershipField(field)) {
        context.ownership[field] = value;
      } else if (this.isFinancialField(field)) {
        context.financial[field] = value;
      } else if (this.isTemporalField(field)) {
        context.temporal[field] = value;
      } else if (this.isRelationshipField(field)) {
        context.relationships[field] = value;
      } else if (this.isOperationalField(field)) {
        context.operational[field] = value;
      }

      // Add evidence metadata if available
      if (meta) {
        context.evidence[field] = {
          source_system: meta.source_system,
          source_field: meta.source_field,
          observed_at: meta.observed_at,
          confidence: meta.confidence,
        };
      }
    }

    return context;
  }

  /**
   * Calculate derived fields for an entity.
   */
  private calculateDerivedFields(
    entity: Record<string, unknown>
  ): Record<string, unknown> {
    return calculateDerivedFields(
      this.getEntityType(entity),
      entity,
      this.derivedFieldRegistry
    );
  }

  /**
   * Calculate KPI contributions for an entity.
   */
  private calculateKPIContributions(
    entity: Record<string, unknown>
  ): KPIContribution[] {
    return calculateKPIContributions(entity, this.kpiRegistry);
  }

  /**
   * Calculate goal progress for an entity.
   */
  private calculateGoalProgress(
    entity: Record<string, unknown>
  ): GoalProgress[] {
    const kpiContributions = this.calculateKPIContributions(entity);
    const kpiMap = new Map(kpiContributions.map(kc => [kc.kpi_id, kc]));

    return this.goalRegistry.map(goal => {
      const contributingKpis = goal.contributing_kpis;
      let totalProgress = 0;
      let kpiCount = 0;

      for (const kpiId of contributingKpis) {
        const kpi = kpiMap.get(kpiId);
        if (kpi) {
          totalProgress += kpi.achievement_percentage;
          kpiCount++;
        }
      }

      const progressPercentage = kpiCount > 0 ? totalProgress / kpiCount : 0;

      return {
        goal_id: goal.id,
        goal_name: goal.name,
        progress_percentage: progressPercentage,
        contributing_kpis: contributingKpis,
      };
    });
  }

  /**
   * Get entity type from entity data.
   */
  private getEntityType(entity: Record<string, unknown>): string {
    return (entity.type as string) || 
           (entity.entity_type as string) || 
           (entity.object_type as string) || 
           "unknown";
  }

  // ── Field Classification Helpers ─────────────────────────────────────────────

  private isIdentityField(field: string): boolean {
    const identityPatterns = [
      /^id$/, /^_id$/, /^uuid$/, /^guid$/,
      /^name$/, /^display_name$/, /^legal_name$/,
      /^email$/, /^phone$/, /^website$/,
      /^code$/, /^slug$/, /^reference$/,
      /^external_id$/, /^source_id$/, /^record_number$/,
    ];
    return identityPatterns.some(pattern => pattern.test(field));
  }

  private isClassificationField(field: string): boolean {
    const classificationPatterns = [
      /^type$/, /^category$/, /^subcategory$/,
      /^industry$/, /^segment$/, /^class$/, /^tier$/,
      /^priority$/, /^severity$/, /^status$/, /^stage$/,
      /^lifecycle/, /^source$/, /^channel$/, /^reason$/,
      /^tags$/, /^keywords$/, /^labels$/,
    ];
    return classificationPatterns.some(pattern => pattern.test(field));
  }

  private isOwnershipField(field: string): boolean {
    const ownershipPatterns = [
      /^owner$/, /^assignee$/, /^manager$/, /^responsible$/,
      /^created_by$/, /^updated_by$/, /^approved_by$/,
      /^requested_by$/, /^team$/, /^department$/, /^role$/,
    ];
    return ownershipPatterns.some(pattern => pattern.test(field));
  }

  private isFinancialField(field: string): boolean {
    const financialPatterns = [
      /^amount/, /^price/, /^cost/, /^revenue/, /^profit/,
      /^margin/, /^discount/, /^tax/, /^currency/,
      /^budget/, /^forecast/, /^actual/, /^balance/,
      /^payment/, /^invoice/, /^billing/,
      /^mrr$/, /^arr$/, /^ltv$/, /^cac$/,
    ];
    return financialPatterns.some(pattern => pattern.test(field));
  }

  private isTemporalField(field: string): boolean {
    const temporalPatterns = [
      /_at$/, /_date$/, /_time$/, /_deadline$/,
      /^created/, /^updated/, /^start/, /^end/,
      /^due/, /^closed/, /^completed/, /^renewal/,
      /^effective/, /^expiration/, /^last_activity/,
      /^next_activity/,
    ];
    return temporalPatterns.some(pattern => pattern.test(field));
  }

  private isRelationshipField(field: string): boolean {
    const relationshipPatterns = [
      /^parent$/, /^child$/, /^account$/, /^contact$/,
      /^customer$/, /^vendor$/, /^partner$/,
      /^project$/, /^initiative$/, /^goal$/, /^task$/,
      /^contract$/, /^product$/, /^asset$/,
      /^dependency$/, /^related_to$/, /^blocked_by$/,
      /^blocks$/, /^belongs_to$/,
    ];
    return relationshipPatterns.some(pattern => pattern.test(field));
  }

  private isOperationalField(field: string): boolean {
    const operationalPatterns = [
      /^status$/, /^health$/, /^availability$/,
      /^progress$/, /^completion/, /^risk$/, /^confidence$/,
      /^quality$/, /^sla$/, /^response_time/, /^resolution_time/,
      /^engagement$/, /^satisfaction$/, /^score$/,
    ];
    return operationalPatterns.some(pattern => pattern.test(field));
  }
}

/**
 * Create a Business Context Enricher with default registries.
 */
export function createBusinessContextEnricher(): BusinessContextEnricher {
  return new BusinessContextEnricher();
}

/**
 * Quick helper to enrich an entity with default settings.
 */
export function enrichEntity(
  entity: Record<string, unknown>,
  provenance: Record<string, SemanticFieldValue> = {},
  temporalHistory: Record<string, TemporalValue[]> = {}
): EnrichedEntity {
  const enricher = createBusinessContextEnricher();
  return enricher.enrichEntity(entity, provenance, temporalHistory);
}
