import type { ProjectionManifest } from '../types'

export const finance: ProjectionManifest = {
  id: 'finance',
  host: 'finance',
  name: 'Finance',
  description: 'Finance workspace — revenue, invoicing, budgets, forecasting',
  icon: 'DollarSign',
  color: '#059669',
  views: [
    { id: 'revenue', label: 'Revenue', path: 'revenue', icon: 'DollarSign', kind: 'dashboard', entity: 'revenue_metric', description: 'MRR, ARR, bookings' },
    { id: 'expenses', label: 'Expenses', path: 'expenses', icon: 'TrendingDown', kind: 'table', entity: 'expense', description: 'Cost tracking and budgets' },
    { id: 'subscriptions', label: 'Subscriptions', path: 'subscriptions', icon: 'RefreshCw', kind: 'table', entity: 'subscription', description: 'Subscription and churn analysis' },
    { id: 'forecast', label: 'Forecast', path: 'forecast', icon: 'LineChart', kind: 'dashboard', entity: 'forecast', description: 'Revenue projections' },
    { id: 'invoicing', label: 'Invoicing', path: 'invoicing', icon: 'FileText', kind: 'table', entity: 'invoice', description: 'Invoice management' },
  ],
  skills: [
    { id: 'revenue-analysis', label: 'Revenue Analysis', capabilityRef: 'twin.revenue-analysis', description: 'Analyze revenue trends and anomalies' },
    { id: 'forecast-model', label: 'Forecast Model', capabilityRef: 'twin.forecast', description: 'Generate revenue forecast models' },
  ],
  agents: [
    { id: 'finance-twin', label: 'Finance Twin', capabilityRef: 'twin.finance', description: 'Financial intelligence and analysis' },
  ],
  workflows: [
    { id: 'month-close', label: 'Month Close', trigger: 'schedule', description: 'Monthly close checklist' },
    { id: 'invoice-overdue', label: 'Invoice Overdue', trigger: 'signal', description: 'Alert on overdue invoices' },
  ],
  capabilityRefs: ['finance.*', 'analytics.revenue', 'billing.*'],
  roleRules: ['finance', 'controller', 'cfo', 'accounting'],
  industryRules: [],
}
