import {
  BadgeDollarSign,
  BriefcaseBusiness,
  FolderKanban,
  Landmark,
  LifeBuoy,
  Megaphone,
  Rocket,
  Scale,
  ScrollText,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import type { DepartmentId } from './department-schema'
export type { DepartmentId } from './department-schema'

export type IndustryId =
  | 'SAAS_TECH'
  | 'PROFESSIONAL_SERVICES'
  | 'HEALTHCARE'
  | 'EDUCATION'
  | 'MANUFACTURING'
  | 'AUTOMOTIVE'
  | 'RETAIL_COMMERCE'
  | 'FINANCIAL_SERVICES'
  | 'LOGISTICS'
  | 'MEDIA'
  | 'PUBLIC_SECTOR'

export type IndustryDef = {
  id: IndustryId
  label: string
  icon: string
  description: string
  focusAreas: string[]
}

export const INDUSTRIES: IndustryDef[] = [
  {
    id: 'SAAS_TECH',
    label: 'Technology / SaaS',
    icon: '💻',
    description:
      'Recurring revenue, product usage, support load, and expansion signals dominate the workbench.',
    focusAreas: ['Usage-led health', 'Renewals', 'Expansion', 'Product telemetry'],
  },
  {
    id: 'PROFESSIONAL_SERVICES',
    label: 'Professional Services',
    icon: '🏢',
    description:
      'Delivery utilization, project profitability, staffing, and client milestones drive operational truth.',
    focusAreas: ['Utilization', 'Project delivery', 'Margin control', 'Client satisfaction'],
  },
  {
    id: 'HEALTHCARE',
    label: 'Healthcare',
    icon: '🏥',
    description:
      'Compliance, patient/member experience, queue health, and regulated workflows shape the projection layer.',
    focusAreas: ['Compliance', 'Case routing', 'Service SLAs', 'Risk controls'],
  },
  {
    id: 'EDUCATION',
    label: 'Education',
    icon: '📚',
    description:
      'Cohorts, engagement, retention, and academic operations need narrative plus live operational views.',
    focusAreas: ['Retention', 'Engagement', 'Programs', 'Outcomes'],
  },
  {
    id: 'MANUFACTURING',
    label: 'Manufacturing',
    icon: '🏭',
    description:
      'Supply chain dependencies, account operations, and service delivery require cross-functional views.',
    focusAreas: ['Supply chain', 'Account health', 'Field service', 'Operational resilience'],
  },
  {
    id: 'AUTOMOTIVE',
    label: 'Automotive / Mobility',
    icon: '🚗',
    description:
      'Partner ecosystems, service operations, field reliability, and dealer performance all intersect.',
    focusAreas: ['Partner operations', 'Service networks', 'Reliability', 'Regional coordination'],
  },
  {
    id: 'RETAIL_COMMERCE',
    label: 'Retail / E-commerce',
    icon: '🛍️',
    description:
      'Demand, fulfillment, merchandising, CX, and finance need shared views and rapid context routing.',
    focusAreas: ['Demand', 'Fulfillment', 'Customer service', 'Merchandising'],
  },
  {
    id: 'FINANCIAL_SERVICES',
    label: 'Financial Services',
    icon: '💰',
    description:
      'Risk, compliance, revenue operations, and service quality all sit behind governed projections.',
    focusAreas: ['Risk', 'Compliance', 'Portfolio health', 'Operational controls'],
  },
  {
    id: 'LOGISTICS',
    label: 'Logistics / Supply Chain',
    icon: '📦',
    description:
      'Capacity, vendor reliability, service levels, and exception handling are the main routed workflows.',
    focusAreas: ['Capacity', 'Exceptions', 'Vendor coordination', 'SLA performance'],
  },
  {
    id: 'MEDIA',
    label: 'Media / Entertainment',
    icon: '🎬',
    description:
      'Campaign performance, launches, cross-functional delivery, and content workflows share the same truth layer.',
    focusAreas: ['Campaigns', 'Content ops', 'Launch readiness', 'Audience signals'],
  },
  {
    id: 'PUBLIC_SECTOR',
    label: 'Government / Public Sector',
    icon: '🏛️',
    description:
      'Program delivery, compliance, procurement, and stakeholder reporting demand audit-friendly projections.',
    focusAreas: ['Compliance', 'Program operations', 'Procurement', 'Executive reporting'],
  },
]

export const INDUSTRY_MAP = Object.fromEntries(
  INDUSTRIES.map((industry) => [industry.id, industry]),
) as Record<IndustryId, IndustryDef>

export type DepartmentOption = {
  id: DepartmentId
  label: string
  icon: string
}

export const DEPARTMENT_GROUPS: Array<{
  category: string
  options: DepartmentOption[]
}> = [
  {
    category: 'Leadership & Go-To-Market',
    options: [
      { id: 'executive', label: 'Founder / Executive', icon: '🎯' },
      { id: 'sales', label: 'Sales', icon: '💼' },
      { id: 'customer-success', label: 'Customer Success', icon: '🤝' },
      { id: 'marketing', label: 'Marketing', icon: '📢' },
    ],
  },
  {
    category: 'Delivery & Operations',
    options: [
      { id: 'project-management', label: 'Project Management', icon: '🗂️' },
      { id: 'business-operations', label: 'Business Operations', icon: '⚙️' },
      { id: 'support', label: 'Support', icon: '🎧' },
      { id: 'technology', label: 'Technology', icon: '🛠️' },
    ],
  },
  {
    category: 'Corporate Functions',
    options: [
      { id: 'finance', label: 'Finance', icon: '💳' },
      { id: 'hr', label: 'Human Resources', icon: '👥' },
      { id: 'legal', label: 'Legal', icon: '⚖️' },
    ],
  },
  {
    category: 'Individual',
    options: [{ id: 'personal', label: 'Personal', icon: '🧠' }],
  },
]

export type DepartmentL1Bridge = {
  coverage: 'native' | 'composed'
  domains: string[]
  note: string
}

export const DEPARTMENT_L1_BRIDGES: Record<DepartmentId, DepartmentL1Bridge> = {
  executive: {
    coverage: 'composed',
    domains: ['revops', 'bizops', 'finance'],
    note:
      'Founder / Executive projections synthesize revenue, operating cadence, and financial control layers into one leadership surface.',
  },
  'customer-success': {
    coverage: 'native',
    domains: ['account-success'],
    note: 'Customer Success maps directly onto the Account Success L1 layer.',
  },
  sales: {
    coverage: 'composed',
    domains: ['salesops', 'revops'],
    note:
      'Sales combines direct pipeline execution with revenue-operations inspection, forecast, and handover coverage.',
  },
  support: {
    coverage: 'native',
    domains: ['service'],
    note: 'Support maps directly onto the service L1 domain.',
  },
  'project-management': {
    coverage: 'composed',
    domains: ['bizops', 'product-engineering'],
    note:
      'Project Management bridges initiative and milestone coordination across business operations and product delivery.',
  },
  marketing: {
    coverage: 'native',
    domains: ['marketing'],
    note: 'Marketing inherits the dedicated marketing L1 workspace.',
  },
  'business-operations': {
    coverage: 'native',
    domains: ['bizops'],
    note: 'Business Operations maps directly onto the bizops domain-views package (components/domain-views/bizops/views/*).',
  },
  technology: {
    coverage: 'composed',
    domains: ['product-engineering', 'it-admin'],
    note:
      'Technology blends product-engineering delivery with infrastructure, incident, and platform administration coverage.',
  },
  hr: {
    coverage: 'composed',
    domains: ['humanresources', 'bizops'],
    note:
      'Human Resources uses the dedicated humanresources route as the primary lens; bizops people modules retain composed coverage where needed.',
  },
  finance: {
    coverage: 'native',
    domains: ['finance'],
    note: 'Finance maps to the dedicated finance L1 workspace.',
  },
  legal: {
    coverage: 'composed',
    domains: ['legal', 'procurement', 'bizops'],
    note:
      'Legal uses the dedicated legal route first; procurement and bizops compliance modules retain contract and governance coverage.',
  },
  personal: {
    coverage: 'native',
    domains: ['personal'],
    note: 'Personal maps directly onto the private personal L1 workspace and continuity layer.',
  },
}

export type DepartmentWorkbenchDef = {
  departmentId: DepartmentId
  viewId: string
  label: string
  icon: LucideIcon
}

export function getWorkbenchViewId(departmentId: DepartmentId) {
  return `${departmentId}-workbench`
}

export const DEPARTMENT_WORKBENCHES: DepartmentWorkbenchDef[] = [
  {
    departmentId: 'executive',
    viewId: getWorkbenchViewId('executive'),
    label: 'Founder / Executive Workbench',
    icon: Sparkles,
  },
  {
    departmentId: 'customer-success',
    viewId: getWorkbenchViewId('customer-success'),
    label: 'Customer Success Workbench',
    icon: BriefcaseBusiness,
  },
  {
    departmentId: 'sales',
    viewId: getWorkbenchViewId('sales'),
    label: 'Sales Workbench',
    icon: BadgeDollarSign,
  },
  {
    departmentId: 'support',
    viewId: getWorkbenchViewId('support'),
    label: 'Support Workbench',
    icon: LifeBuoy,
  },
  {
    departmentId: 'project-management',
    viewId: getWorkbenchViewId('project-management'),
    label: 'Project Management Workbench',
    icon: FolderKanban,
  },
  {
    departmentId: 'marketing',
    viewId: getWorkbenchViewId('marketing'),
    label: 'Marketing Workbench',
    icon: Megaphone,
  },
  {
    departmentId: 'business-operations',
    viewId: getWorkbenchViewId('business-operations'),
    label: 'Business Operations Workbench',
    icon: Workflow,
  },
  {
    departmentId: 'technology',
    viewId: getWorkbenchViewId('technology'),
    label: 'Technology Workbench',
    icon: Rocket,
  },
  {
    departmentId: 'hr',
    viewId: getWorkbenchViewId('hr'),
    label: 'Human Resources Workbench',
    icon: Users,
  },
  {
    departmentId: 'finance',
    viewId: getWorkbenchViewId('finance'),
    label: 'Finance Workbench',
    icon: Landmark,
  },
  {
    departmentId: 'legal',
    viewId: getWorkbenchViewId('legal'),
    label: 'Legal Workbench',
    icon: Scale,
  },
  {
    departmentId: 'personal',
    viewId: getWorkbenchViewId('personal'),
    label: 'Personal Workbench',
    icon: ScrollText,
  },
]

export const WORKBENCH_VIEW_TO_DEPARTMENT = Object.fromEntries(
  DEPARTMENT_WORKBENCHES.map((workbench) => [workbench.viewId, workbench.departmentId]),
) as Record<string, DepartmentId>
