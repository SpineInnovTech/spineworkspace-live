import { NextResponse } from 'next/server';

const MOCK_PROPOSALS = [
  {
    id: 'prop_001',
    intent: 'Update account health score for Acme Corp based on recent engagement data',
    actor: 'twin',
    entity_id: 'acc_001',
    entity_name: 'Acme Corp',
    capability: 'account.health.update',
    status: 'pending',
    risk_level: 'low',
    evidence: [
      { type: 'engagement', summary: '3 meetings in last 7 days', weight: 0.8 },
      { type: 'support', summary: 'No open tickets in 30 days', weight: 0.7 },
    ],
    proposed_changes: { health: 82, confidence: 0.85 },
    created_at: '2026-07-12T10:00:00Z',
    expires_at: '2026-07-13T10:00:00Z',
  },
  {
    id: 'prop_002',
    intent: 'Sync Salesforce contacts for Northwind Traders',
    actor: 'automation',
    entity_id: 'acc_002',
    entity_name: 'Northwind Traders',
    capability: 'integration.sync.contacts',
    status: 'pending',
    risk_level: 'medium',
    evidence: [
      { type: 'data_freshness', summary: 'Last sync 48 hours ago', weight: 0.6 },
      { type: 'drift', summary: '12 records changed in source', weight: 0.7 },
    ],
    proposed_changes: { sync_type: 'delta', record_count: 12 },
    created_at: '2026-07-12T08:30:00Z',
    expires_at: '2026-07-13T08:30:00Z',
  },
  {
    id: 'prop_003',
    intent: 'Archive stale leads older than 90 days with no activity',
    actor: 'governor',
    entity_id: null,
    entity_name: null,
    capability: 'entity.archive.stale',
    status: 'approved',
    risk_level: 'low',
    evidence: [
      { type: 'policy', summary: 'Matches retention policy POL-001', weight: 0.9 },
      { type: 'count', summary: '23 leads match criteria', weight: 0.5 },
    ],
    proposed_changes: { archive_count: 23, criteria: 'no_activity_90d' },
    created_at: '2026-07-11T14:00:00Z',
    approved_at: '2026-07-11T14:05:00Z',
    approved_by: 'usr_001',
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: MOCK_PROPOSALS,
    summary: {
      total: MOCK_PROPOSALS.length,
      pending: MOCK_PROPOSALS.filter(p => p.status === 'pending').length,
      approved: MOCK_PROPOSALS.filter(p => p.status === 'approved').length,
      rejected: MOCK_PROPOSALS.filter(p => p.status === 'rejected').length,
    },
  });
}
