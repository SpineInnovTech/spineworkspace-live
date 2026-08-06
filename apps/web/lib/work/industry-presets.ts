// Industry-specific vocabulary and KPI overrides

import type { Industry } from '@/lib/data/types';

export interface IndustryPreset {
  industry: Industry;
  name: string;
  vocabulary: Record<string, string>;
  kpis: Record<string, string>;
  defaultFilters: Record<string, string>;
}

export const INDUSTRY_PRESETS: Record<Industry, IndustryPreset> = {
  saas: {
    industry: 'saas',
    name: 'SaaS',
    vocabulary: {
      'pipeline': 'Pipeline',
      'opportunity': 'Deal',
      'contact': 'Decision Maker',
      'customer': 'Account',
      'revenue': 'MRR / ARR',
      'churn': 'Churn Rate',
      'expansion': 'Expansion Revenue',
    },
    kpis: {
      'arr': 'Annual Recurring Revenue',
      'mrr': 'Monthly Recurring Revenue',
      'customer_ltv': 'Customer LTV',
      'cac': 'Customer Acquisition Cost',
      'nrr': 'Net Revenue Retention',
      'churn_rate': 'Monthly Churn Rate',
    },
    defaultFilters: {
      'timeframe': 'monthly',
      'currency': 'USD',
      'segment': 'all',
    },
  },
  healthcare: {
    industry: 'healthcare',
    name: 'Healthcare',
    vocabulary: {
      'pipeline': 'Patient Pipeline',
      'opportunity': 'Treatment Plan',
      'contact': 'Patient',
      'customer': 'Healthcare Facility',
      'revenue': 'Service Revenue',
      'churn': 'Patient Attrition',
      'expansion': 'Service Expansion',
    },
    kpis: {
      'patient_satisfaction': 'Patient Satisfaction Score',
      'treatment_completion': 'Treatment Completion Rate',
      'readmission_rate': 'Readmission Rate',
      'average_length_stay': 'Average Length of Stay',
      'case_load': 'Current Case Load',
      'provider_utilization': 'Provider Utilization Rate',
    },
    defaultFilters: {
      'timeframe': 'quarterly',
      'speciality': 'all',
      'facility': 'all',
    },
  },
  fintech: {
    industry: 'fintech',
    name: 'Fintech',
    vocabulary: {
      'pipeline': 'Transaction Pipeline',
      'opportunity': 'Financial Product',
      'contact': 'Account Holder',
      'customer': 'Financial Institution',
      'revenue': 'Transaction Fees / AUM',
      'churn': 'Account Closure Rate',
      'expansion': 'Cross-sell Opportunities',
    },
    kpis: {
      'aum': 'Assets Under Management',
      'transaction_volume': 'Transaction Volume',
      'transaction_value': 'Average Transaction Value',
      'fee_revenue': 'Fee Revenue',
      'compliance_score': 'Compliance Score',
      'user_retention': 'User Retention Rate',
    },
    defaultFilters: {
      'timeframe': 'daily',
      'asset_class': 'all',
      'region': 'all',
    },
  },
  other: {
    industry: 'other',
    name: 'Other',
    vocabulary: {
      'pipeline': 'Pipeline',
      'opportunity': 'Opportunity',
      'contact': 'Contact',
      'customer': 'Customer',
      'revenue': 'Revenue',
      'churn': 'Churn',
      'expansion': 'Expansion',
    },
    kpis: {
      'total_revenue': 'Total Revenue',
      'average_deal_size': 'Average Deal Size',
      'sales_cycle': 'Sales Cycle Length',
      'win_rate': 'Win Rate',
      'conversion_rate': 'Conversion Rate',
      'retention_rate': 'Retention Rate',
    },
    defaultFilters: {
      'timeframe': 'monthly',
    },
  },
};

export function getIndustryPreset(industry: Industry): IndustryPreset {
  return INDUSTRY_PRESETS[industry] || INDUSTRY_PRESETS.other;
}

export function translateVocabulary(industry: Industry, term: string): string {
  const preset = getIndustryPreset(industry);
  return preset.vocabulary[term] || term;
}

export function getKpiDefinition(industry: Industry, kpi: string): string {
  const preset = getIndustryPreset(industry);
  return preset.kpis[kpi] || kpi;
}
