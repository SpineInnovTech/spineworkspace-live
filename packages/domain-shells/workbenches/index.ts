/**
 * Domain Workbenches Index
 * Spine-aligned dashboards for all 12 departments
 * Each workbench renders domain-specific EntityTypes and metrics
 */

// Foundation & Types
export type {
  EntityType,
  CanonicalField,
  SpineRow,
  MetricDefinition,
  DomainMetrics,
} from './foundation/spine-types';

export { DOMAIN_CONFIGS } from './foundation/spine-types';

// Metric Engine
export { MetricEngine } from './foundation/metric-engine';
export type { ComputedMetric, DataQityStatus } from './foundation/metric-engine';

// Metrics Definitions
export {
  SALES_REVOPS_METRICS,
  FINANCE_METRICS,
  CSM_METRICS,
  ENGINEERING_METRICS,
  MARKETING_METRICS,
  PHASE1_METRICS,
  METRICS_BY_DOMAIN,
} from './foundation/metrics-definitions';

// Components
export { SpineCard } from './components/spine-card';
export { DataGapPrompt } from './components/data-gap-prompt';

// Workbenches - Phase 1
export { SalesRevOpsWorkbench } from './sales-revops-workbench';

// Future Phase 2 workbenches to be imported:
// export { FinanceWorkbench } from './finance-workbench';
// export { CSMWorkbench } from './csm-workbench';
// export { EngineeringWorkbench } from './engineering-workbench';
// export { MarketingWorkbench } from './marketing-workbench';

// Future Phase 3 workbenches:
// export { LegalWorkbench } from './legal-workbench';
// export { HRPeopleWorkbench } from './hr-people-workbench';
// export { SupplyChainWorkbench } from './supply-chain-workbench';

// Future Phase 4 workbenches:
// export { SupportWorkbench } from './support-workbench';
// export { HealthcareWorkbench } from './healthcare-workbench';
// export { EducationWorkbench } from './education-workbench';
// export { FreelancersWorkbench } from './freelancers-workbench';
