export type ProjectionId =
  | 'founder'
  | 'sales'
  | 'cs'
  | 'marketing'
  | 'finance'
  | 'operations'
  | 'product'
  | 'engineering'
  | 'account-success'
  | 'technical-account-success'
  | 'business-intelligence'
  | 'campaigns'
  | 'knowledge-management'
  | 'revops'
  | 'support'
  | 'brandstore'
  | 'book-of-records'
  | 'ops'

export type ViewKind = 'table' | 'board' | 'calendar' | 'dashboard' | 'canvas' | 'feed'

export interface ViewManifest {
  id: string
  label: string
  path: string
  icon: string
  kind: ViewKind
  entity: string
  description: string
}

export interface SkillManifest {
  id: string
  label: string
  capabilityRef: string
  description: string
}

export interface AgentBinding {
  id: string
  label: string
  capabilityRef: string
  description: string
}

export interface WorkflowBinding {
  id: string
  label: string
  trigger: 'manual' | 'signal' | 'schedule' | 'event'
  description: string
}

export interface ProjectionManifest {
  id: ProjectionId
  host: string
  name: string
  description: string
  icon: string
  color: string
  views: ViewManifest[]
  skills: SkillManifest[]
  agents: AgentBinding[]
  workflows: WorkflowBinding[]
  capabilityRefs: string[]
  roleRules: string[]
  industryRules: string[]
}
