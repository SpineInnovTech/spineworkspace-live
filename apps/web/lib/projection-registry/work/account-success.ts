import type { ProjectionManifest } from '../types'

export const accountSuccess: ProjectionManifest = {
  id: 'account-success',
  host: 'account-success',
  name: 'Account Success',
  description: 'Account Success workspace — strategic account management, expansion',
  icon: 'Award',
  color: '#14B8A6',
  views: [
    { id: 'strategic-accounts', label: 'Strategic Accounts', path: 'strategic-accounts', icon: 'Building2', kind: 'table', entity: 'account', description: 'Key account management' },
    { id: 'expansion', label: 'Expansion', path: 'expansion', icon: 'TrendingUp', kind: 'board', entity: 'expansion_opportunity', description: 'Upsell and cross-sell opportunities' },
    { id: 'account-plans', label: 'Account Plans', path: 'account-plans', icon: 'FileText', kind: 'canvas', entity: 'account_plan', description: 'Strategic account plans' },
    { id: 'executive-contacts', label: 'Executive Contacts', path: 'executive-contacts', icon: 'Users', kind: 'table', entity: 'contact', description: 'Executive relationship mapping' },
  ],
  skills: [
    { id: 'account-review', label: 'Account Review', capabilityRef: 'twin.account-review', description: 'Prepare strategic account review' },
  ],
  agents: [
    { id: 'account-twin', label: 'Account Twin', capabilityRef: 'twin.account', description: 'Strategic account intelligence' },
  ],
  workflows: [
    { id: 'expansion-signal', label: 'Expansion Signal', trigger: 'signal', description: 'Detect expansion opportunities' },
  ],
  capabilityRefs: ['cs.*', 'sales.*', 'analytics.health-score'],
  roleRules: ['account-success', 'strategic-csm', 'vp-cs'],
  industryRules: [],
}
