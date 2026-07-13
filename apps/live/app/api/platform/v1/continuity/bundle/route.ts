import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      bundle_id: 'ctx_001',
      tenant_id: 'tnt_default',
      user_id: 'usr_001',
      context_type: 'workbench',
      current_entity: {
        id: 'acc_001',
        name: 'Acme Corp',
        type: 'account',
      },
      active_work: [
        {
          id: 'work_001',
          title: 'Prepare QBR deck for Acme Corp',
          type: 'qbr_preparation',
          priority: 'high',
          due_date: '2026-07-25T00:00:00Z',
          progress: 0.65,
        },
        {
          id: 'work_002',
          title: 'Review renewal proposal for Northwind',
          type: 'renewal_review',
          priority: 'medium',
          due_date: '2026-08-15T00:00:00Z',
          progress: 0.3,
        },
      ],
      recent_changes: [
        {
          entity_id: 'acc_001',
          field: 'health_score',
          old_value: 78,
          new_value: 82,
          changed_at: '2026-07-12T14:30:00Z',
          source: 'engagement_analysis',
        },
        {
          entity_id: 'acc_002',
          field: 'contract_status',
          old_value: 'active',
          new_value: 'renewal_due',
          changed_at: '2026-07-11T10:00:00Z',
          source: 'contract_monitor',
        },
      ],
      attention_items: [
        {
          type: 'risk',
          entity_id: 'acc_002',
          entity_name: 'Northwind Traders',
          reason: 'Contract renewal due in 34 days with declining usage',
          severity: 'high',
        },
        {
          type: 'opportunity',
          entity_id: 'acc_004',
          entity_name: 'Fabrikam Inc',
          reason: 'License expansion completed - upsell premium support',
          severity: 'medium',
        },
      ],
      twin_observations: [
        {
          id: 'obs_001',
          insight: 'Acme Corp engagement has increased 25% this month. Consider discussing expansion into their APAC office.',
          confidence: 0.85,
          created_at: '2026-07-12T09:00:00Z',
        },
      ],
      hydration_progress: {
        instant: 1.0,
        operational: 0.85,
        historical: 0.6,
      },
    },
  });
}
