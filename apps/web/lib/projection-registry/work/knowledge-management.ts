import type { ProjectionManifest } from '../types'

export const knowledgeManagement: ProjectionManifest = {
  id: 'knowledge-management',
  host: 'knowledge-management',
  name: 'Knowledge Management',
  description: 'Knowledge Management workspace — knowledge base, documentation, policies',
  icon: 'BookOpen',
  color: '#8B5CF6',
  views: [
    { id: 'articles', label: 'Articles', path: 'articles', icon: 'FileText', kind: 'table', entity: 'article', description: 'Knowledge articles' },
    { id: 'policies', label: 'Policies', path: 'policies', icon: 'Shield', kind: 'table', entity: 'policy', description: 'Organizational policies' },
    { id: 'procedures', label: 'Procedures', path: 'procedures', icon: 'ListTodo', kind: 'table', entity: 'procedure', description: 'Standard procedures' },
    { id: 'taxonomy', label: 'Taxonomy', path: 'taxonomy', icon: 'Network', kind: 'canvas', entity: 'taxonomy', description: 'Knowledge taxonomy' },
  ],
  skills: [
    { id: 'article-draft', label: 'Article Draft', capabilityRef: 'twin.article-draft', description: 'Draft knowledge articles' },
    { id: 'policy-review', label: 'Policy Review', capabilityRef: 'twin.policy-review', description: 'Review policy documents' },
  ],
  agents: [
    { id: 'km-twin', label: 'KM Twin', capabilityRef: 'twin.km', description: 'Knowledge management intelligence' },
  ],
  workflows: [
    { id: 'article-review', label: 'Article Review', trigger: 'event', description: 'Article review and publish workflow' },
    { id: 'policy-expiry', label: 'Policy Expiry', trigger: 'schedule', description: 'Policy review reminder' },
  ],
  capabilityRefs: ['knowledge.*'],
  roleRules: ['knowledge-management', 'technical-writer', 'documentation'],
  industryRules: [],
}
