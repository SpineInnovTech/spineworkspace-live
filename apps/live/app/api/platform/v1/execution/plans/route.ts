import { NextResponse } from 'next/server';

const MOCK_EXECUTION_PLANS = [
  {
    id: 'exec_001',
    capability_ref: 'cap:integration.sync.contacts',
    status: 'completed',
    runtime: {
      type: 'PIPELINE',
      provider: 'pipeline-worker',
    },
    steps: [
      { id: 'step_1', name: 'Extract contacts', status: 'completed', duration_ms: 1200 },
      { id: 'step_2', name: 'Normalize fields', status: 'completed', duration_ms: 800 },
      { id: 'step_3', name: 'Upsert to Spine', status: 'completed', duration_ms: 1500 },
    ],
    authority: {
      approved_by: 'usr_001',
      approved_at: '2026-07-12T14:00:00Z',
      policy: 'auto_approve_low_risk',
    },
    result: { synced: 12, failed: 0 },
    created_at: '2026-07-12T14:00:00Z',
    completed_at: '2026-07-12T14:00:03.5Z',
  },
  {
    id: 'exec_002',
    capability_ref: 'cap:account.health.update',
    status: 'running',
    runtime: {
      type: 'AI',
      provider: 'think-runtime',
    },
    steps: [
      { id: 'step_1', name: 'Gather engagement data', status: 'completed', duration_ms: 500 },
      { id: 'step_2', name: 'Analyze patterns', status: 'running', duration_ms: null },
      { id: 'step_3', name: 'Calculate health score', status: 'pending', duration_ms: null },
    ],
    authority: {
      proposed_by: 'twin',
      proposal_id: 'prop_001',
    },
    progress: 0.45,
    created_at: '2026-07-12T10:05:00Z',
  },
  {
    id: 'exec_003',
    capability_ref: 'cap:entity.archive.stale',
    status: 'queued',
    runtime: {
      type: 'PIPELINE',
      provider: 'pipeline-worker',
    },
    steps: [
      { id: 'step_1', name: 'Identify stale entities', status: 'pending', duration_ms: null },
      { id: 'step_2', name: 'Create archive snapshots', status: 'pending', duration_ms: null },
      { id: 'step_3', name: 'Soft delete originals', status: 'pending', duration_ms: null },
    ],
    authority: {
      approved_by: 'usr_001',
      approved_at: '2026-07-11T14:05:00Z',
      policy: 'manual_approval',
    },
    created_at: '2026-07-11T14:10:00Z',
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: MOCK_EXECUTION_PLANS,
    summary: {
      total: MOCK_EXECUTION_PLANS.length,
      completed: MOCK_EXECUTION_PLANS.filter(p => p.status === 'completed').length,
      running: MOCK_EXECUTION_PLANS.filter(p => p.status === 'running').length,
      queued: MOCK_EXECUTION_PLANS.filter(p => p.status === 'queued').length,
    },
  });
}
