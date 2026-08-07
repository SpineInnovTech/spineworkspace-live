import type { ProjectionManifest } from '../types'

export const support: ProjectionManifest = {
  id: 'support',
  host: 'support',
  name: 'Support',
  description: 'Support workspace — tickets, SLA tracking, customer support',
  icon: 'Headphones',
  color: '#EF4444',
  views: [
    { id: 'tickets', label: 'Tickets', path: 'tickets', icon: 'Ticket', kind: 'table', entity: 'ticket', description: 'Support tickets' },
    { id: 'sla-tracker', label: 'SLA Tracker', path: 'sla-tracker', icon: 'Clock', kind: 'dashboard', entity: 'sla_metric', description: 'SLA compliance tracking' },
    { id: 'escalations', label: 'Escalations', path: 'escalations', icon: 'AlertTriangle', kind: 'table', entity: 'escalation', description: 'Escalated issues' },
    { id: 'support-kb', label: 'Support KB', path: 'support-kb', icon: 'BookOpen', kind: 'canvas', entity: 'article', description: 'Support knowledge base' },
  ],
  skills: [
    { id: 'ticket-summary', label: 'Ticket Summary', capabilityRef: 'twin.ticket-summary', description: 'Summarize ticket history and context' },
    { id: 'resolution-suggest', label: 'Resolution Suggest', capabilityRef: 'twin.resolution-suggest', description: 'Suggest resolutions from KB' },
  ],
  agents: [
    { id: 'support-twin', label: 'Support Twin', capabilityRef: 'twin.support', description: 'Support intelligence and automation' },
  ],
  workflows: [
    { id: 'sla-breach', label: 'SLA Breach', trigger: 'signal', description: 'Alert and escalate SLA breaches' },
    { id: 'ticket-routing', label: 'Ticket Routing', trigger: 'event', description: 'Auto-route tickets by category' },
  ],
  capabilityRefs: ['support.*', 'knowledge.*'],
  roleRules: ['support', 'support-agent', 'support-manager'],
  industryRules: [],
}
