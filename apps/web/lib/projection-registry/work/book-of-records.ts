import type { ProjectionManifest } from '../types'

export const bookOfRecords: ProjectionManifest = {
  id: 'book-of-records',
  host: 'book-of-records',
  name: 'Book of Records',
  description: 'Book of Records — canonical business records, audit trail',
  icon: 'Database',
  color: '#64748B',
  views: [
    { id: 'entities', label: 'Entities', path: 'entities', icon: 'Database', kind: 'table', entity: 'spine_entity', description: 'Canonical entity records' },
    { id: 'audit-trail', label: 'Audit Trail', path: 'audit-trail', icon: 'FileText', kind: 'feed', entity: 'audit_event', description: 'Change history' },
    { id: 'reconciliation', label: 'Reconciliation', path: 'reconciliation', icon: 'CheckCircle', kind: 'table', entity: 'reconciliation', description: 'Data reconciliation' },
  ],
  skills: [
    { id: 'entity-trace', label: 'Entity Trace', capabilityRef: 'twin.entity-trace', description: 'Trace entity provenance and lineage' },
  ],
  agents: [
    { id: 'records-twin', label: 'Records Twin', capabilityRef: 'twin.records', description: 'Records integrity intelligence' },
  ],
  workflows: [
    { id: 'reconciliation-run', label: 'Reconciliation', trigger: 'schedule', description: 'Scheduled data reconciliation' },
  ],
  capabilityRefs: ['audit.*', 'governance.*'],
  roleRules: ['admin', 'data-steward', 'compliance'],
  industryRules: [],
}
