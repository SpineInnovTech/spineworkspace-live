/**
 * Spine Entity Type Definitions
 * Aligned to 974 CANONICAL_FIELDS across 12 domains
 * Each workbench renders Spine EntityTypes with domain-specific metrics
 */

export type EntityType = 
  | 'DEAL' 
  | 'ACCOUNT' 
  | 'CONTACT'
  | 'OPPORTUNITY'
  | 'ACTIVITY'
  | 'INVOICE'
  | 'REVENUE'
  | 'ACCOUNT_HEALTH'
  | 'INCIDENT'
  | 'CHANGE'
  | 'EMPLOYEE'
  | 'CONTRACT'
  | 'CAMPAIGN'
  | 'SUPPORT_TICKET'
  | 'SUPPLIER'
  | 'SHIPMENT'
  | 'PATIENT'
  | 'STUDENT';

export type NullPolicy = 
  | 'BLOCK'      // Row rejected if missing (73 fields)
  | 'DERIVE'     // Computed from other Spine fields (78 fields)
  | 'DEFAULT'    // Sensible default applied (21 fields)
  | 'ENRICH'     // Null OK, hydrates when connector added (44 fields)
  | 'SIGNAL';    // Null triggers data-gap prompt (19 fields)

export interface CanonicalField {
  field_name: string;
  type: 'uuid' | 'string' | 'number' | 'boolean' | 'date' | 'array' | 'json' | 'enum';
  null_policy: NullPolicy;
  default_value?: any;
  derive_logic?: string;
  metric_refs: string[];
  phase: 'P1' | 'P2' | 'P3';
  validation_notes?: string;
  domain: string;
}

export interface SpineRow {
  id: string;
  entity_type: EntityType;
  domain: string;
  created_at: string;
  updated_at: string;
  data: Record<string, any>;
  data_quality_score: number;
  missing_fields: string[];
  connected_tools: string[];
}

export interface MetricDefinition {
  metric_id: string;
  metric_name: string;
  domain: string;
  formula: string;
  entity_type: EntityType;
  field_refs: string[];
  goal_refs: string[];
  threshold_good: number;
  threshold_warning: number;
  unit: 'percentage' | 'currency' | 'count' | 'days' | 'ratio' | 'score';
  trend_period: '7d' | '30d' | '90d';
  signal_type: 'positive' | 'negative' | 'neutral';
}

export interface DomainMetrics {
  domain: string;
  metrics: MetricDefinition[];
  primary_entity_type: EntityType;
  secondary_entity_types: EntityType[];
}

/**
 * Domain Configurations - Spine EntityTypes each domain needs
 */

export const DOMAIN_CONFIGS: Record<string, {
  label: string;
  icon: string;
  primary_entity_type: EntityType;
  secondary_entity_types: EntityType[];
  connector_count: number;
  canonical_field_count: number;
  phase: 'P1' | 'P2' | 'P3' | 'P4';
}> = {
  sales_revops: {
    label: 'Sales/RevOps',
    icon: 'TrendingUp',
    primary_entity_type: 'DEAL',
    secondary_entity_types: ['ACCOUNT', 'CONTACT', 'OPPORTUNITY', 'ACTIVITY'],
    connector_count: 5,
    canonical_field_count: 89,
    phase: 'P1',
  },
  finance: {
    label: 'Finance',
    icon: 'DollarSign',
    primary_entity_type: 'INVOICE',
    secondary_entity_types: ['REVENUE', 'ACCOUNT', 'CONTRACT'],
    connector_count: 4,
    canonical_field_count: 76,
    phase: 'P1',
  },
  csm: {
    label: 'CSM/TAM',
    icon: 'Users',
    primary_entity_type: 'ACCOUNT_HEALTH',
    secondary_entity_types: ['ACCOUNT', 'CONTACT', 'ACTIVITY', 'CONTRACT'],
    connector_count: 6,
    canonical_field_count: 94,
    phase: 'P1',
  },
  engineering: {
    label: 'Engineering',
    icon: 'Code',
    primary_entity_type: 'INCIDENT',
    secondary_entity_types: ['CHANGE', 'ACTIVITY', 'ACCOUNT'],
    connector_count: 4,
    canonical_field_count: 67,
    phase: 'P2',
  },
  marketing: {
    label: 'Marketing',
    icon: 'Megaphone',
    primary_entity_type: 'CAMPAIGN',
    secondary_entity_types: ['CONTACT', 'ACTIVITY', 'ACCOUNT'],
    connector_count: 5,
    canonical_field_count: 71,
    phase: 'P2',
  },
  legal: {
    label: 'Legal',
    icon: 'FileText',
    primary_entity_type: 'CONTRACT',
    secondary_entity_types: ['ACCOUNT', 'INVOICE'],
    connector_count: 2,
    canonical_field_count: 54,
    phase: 'P2',
  },
  hr_people: {
    label: 'HR/People',
    icon: 'Users2',
    primary_entity_type: 'EMPLOYEE',
    secondary_entity_types: ['ACTIVITY', 'CONTACT'],
    connector_count: 3,
    canonical_field_count: 63,
    phase: 'P3',
  },
  supply_chain: {
    label: 'Supply Chain',
    icon: 'Package',
    primary_entity_type: 'SUPPLIER',
    secondary_entity_types: ['SHIPMENT', 'ACCOUNT', 'ACTIVITY'],
    connector_count: 5,
    canonical_field_count: 81,
    phase: 'P3',
  },
  support: {
    label: 'Support',
    icon: 'HelpCircle',
    primary_entity_type: 'SUPPORT_TICKET',
    secondary_entity_types: ['ACCOUNT', 'CONTACT', 'ACTIVITY'],
    connector_count: 3,
    canonical_field_count: 58,
    phase: 'P3',
  },
  healthcare: {
    label: 'Healthcare',
    icon: 'Heart',
    primary_entity_type: 'PATIENT',
    secondary_entity_types: ['ACCOUNT', 'ACTIVITY', 'CONTACT'],
    connector_count: 4,
    canonical_field_count: 78,
    phase: 'P4',
  },
  education: {
    label: 'Education',
    icon: 'BookOpen',
    primary_entity_type: 'STUDENT',
    secondary_entity_types: ['ACCOUNT', 'ACTIVITY', 'CONTACT'],
    connector_count: 3,
    canonical_field_count: 69,
    phase: 'P4',
  },
  freelancers: {
    label: 'Freelancers',
    icon: 'Briefcase',
    primary_entity_type: 'CONTACT',
    secondary_entity_types: ['ACTIVITY', 'INVOICE'],
    connector_count: 2,
    canonical_field_count: 42,
    phase: 'P4',
  },
};
