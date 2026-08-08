import type { ProjectionManifest } from '../types'

export const product: ProjectionManifest = {
  id: 'product',
  host: 'product',
  name: 'Product',
  description: 'Product workspace — roadmap, features, feedback, releases, analytics',
  icon: 'Zap',
  color: '#3B82F6',
  views: [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'product_metric', description: 'Product overview and KPIs' },
    { id: 'roadmap', label: 'Roadmap', path: 'roadmap', icon: 'Map', kind: 'canvas', entity: 'initiative', description: 'Product roadmap and timeline' },
    { id: 'features', label: 'Features', path: 'features', icon: 'Layers', kind: 'board', entity: 'feature', description: 'Feature definitions and specs' },
    { id: 'feedback', label: 'Feedback', path: 'feedback', icon: 'MessageSquare', kind: 'feed', entity: 'feedback', description: 'Customer feedback and requests' },
    { id: 'releases', label: 'Releases', path: 'releases', icon: 'Package', kind: 'table', entity: 'release', description: 'Release planning and notes' },
    { id: 'decisions', label: 'Decisions', path: 'decisions', icon: 'Lightbulb', kind: 'table', entity: 'decision', description: 'Product decisions and ADRs' },
    { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'BarChart3', kind: 'dashboard', entity: 'product_metric', description: 'Product usage analytics' },
  ],
  skills: [
    { id: 'feature-spec', label: 'Feature Spec', capabilityRef: 'twin.feature-spec', description: 'Draft feature specifications' },
    { id: 'feedback-synthesis', label: 'Feedback Synthesis', capabilityRef: 'twin.feedback-synthesis', description: 'Synthesize customer feedback themes' },
  ],
  agents: [
    { id: 'product-twin', label: 'Product Twin', capabilityRef: 'twin.product', description: 'Product intelligence and prioritization' },
  ],
  workflows: [
    { id: 'release-checklist', label: 'Release Checklist', trigger: 'manual', description: 'Release readiness workflow' },
    { id: 'feedback-triage', label: 'Feedback Triage', trigger: 'event', description: 'Auto-categorize inbound feedback' },
  ],
  capabilityRefs: ['product.*', 'analytics.*'],
  roleRules: ['product', 'pm', 'vp-product', 'cpo'],
  industryRules: [],
}
