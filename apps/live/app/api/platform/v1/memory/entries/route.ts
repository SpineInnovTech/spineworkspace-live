import { NextResponse } from 'next/server';

const MOCK_MEMORY_ENTRIES = [
  {
    id: 'mem_001',
    tenant_id: 'tnt_default',
    user_id: 'usr_001',
    scope: 'org',
    tier: 'active',
    content: 'Acme Corp QBR scheduled for July 25. Key topics: renewal discussion, product roadmap feedback, and expansion into APAC region.',
    entity_refs: ['acc_001'],
    confidence: 0.92,
    source: 'conversation',
    created_at: '2026-07-10T09:00:00Z',
    last_accessed: '2026-07-12T08:30:00Z',
    access_count: 5,
  },
  {
    id: 'mem_002',
    tenant_id: 'tnt_default',
    user_id: 'usr_001',
    scope: 'org',
    tier: 'active',
    content: 'Northwind Traders contract renewal is due August 15. Current ARR: $80K. Risk of downsell due to reduced usage in Q2.',
    entity_refs: ['acc_002'],
    confidence: 0.88,
    source: 'system',
    created_at: '2026-07-08T14:00:00Z',
    last_accessed: '2026-07-11T16:00:00Z',
    access_count: 3,
  },
  {
    id: 'mem_003',
    tenant_id: 'tnt_default',
    user_id: 'usr_001',
    scope: 'work',
    tier: 'active',
    content: 'Engineering team decided to migrate from PostgreSQL to Turso for edge compatibility. Migration timeline: 3 weeks starting July 20.',
    entity_refs: [],
    confidence: 0.95,
    source: 'meeting',
    created_at: '2026-07-12T10:00:00Z',
    last_accessed: '2026-07-12T10:00:00Z',
    access_count: 1,
  },
  {
    id: 'mem_004',
    tenant_id: 'tnt_default',
    user_id: 'usr_002',
    scope: 'org',
    tier: 'recent',
    content: 'Fabrikam Inc expanded their license from 50 to 150 seats. Upsell opportunity for premium support tier.',
    entity_refs: ['acc_004'],
    confidence: 0.82,
    source: 'system',
    created_at: '2026-07-05T11:00:00Z',
    last_accessed: '2026-07-09T13:00:00Z',
    access_count: 2,
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: MOCK_MEMORY_ENTRIES,
    summary: {
      total: MOCK_MEMORY_ENTRIES.length,
      active: MOCK_MEMORY_ENTRIES.filter(m => m.tier === 'active').length,
      recent: MOCK_MEMORY_ENTRIES.filter(m => m.tier === 'recent').length,
      by_scope: {
        org: MOCK_MEMORY_ENTRIES.filter(m => m.scope === 'org').length,
        work: MOCK_MEMORY_ENTRIES.filter(m => m.scope === 'work').length,
        personal: MOCK_MEMORY_ENTRIES.filter(m => m.scope === 'personal').length,
      },
    },
  });
}
