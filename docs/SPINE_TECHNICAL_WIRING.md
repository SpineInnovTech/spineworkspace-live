# Spine Technical Wiring Guide
## "How everything connects through the Spine"

---

## 0. Spine-Only Wiring Principle

**All wiring is based on the Spine only.** The Spine schema (migrations 033, 045, 046, 047, 050 and `spine_schema_registry`) is the single source of truth for:

- **Which tables and columns exist** — Loader and Normalizer write only to these.
- **Which fields are canonical** — `iw_canonical_fields.canonical_field` must match a **Spine column name** for the (domain, entity_type) that resolves to a Spine table. No field is ingested that does not exist in the Spine.
- **What Intelligence and Workspace use** — Entity 360, proposals, and UI modules read only from Spine tables/views.

`iw_canonical_fields` does not define the schema; it maps **source systems** (HubSpot, Salesforce, etc.) to **existing Spine columns**. When adding a new connector, you add rows that reference Spine (domain, entity_type, canonical_field); you do not add new columns to the Spine via this table.

---

## 1. Loader → Spine Field Mapping

### The Canonical Fields Table (Spine-Derived)

```sql
-- Loader uses this to know where to put each field
CREATE TABLE iw_canonical_fields (
  domain TEXT NOT NULL,              -- 'SALES', 'CSM', 'FINANCE', etc.
  entity_type TEXT NOT NULL,         -- 'opportunity', 'account', 'invoice'
  canonical_field TEXT NOT NULL,     -- 'arr', 'health_score', 'close_date'
  field_type TEXT NOT NULL,          -- 'INTEGER', 'TEXT', 'TIMESTAMP', 'JSONB'
  is_required BOOLEAN DEFAULT false,
  is_pii BOOLEAN DEFAULT false,
  
  -- Source mappings (Loader looks these up)
  source_object_map JSONB DEFAULT '{}',
  -- Example: {"HubSpot": "deal.amount", "Salesforce": "Amount", "Stripe": "amount"}
  
  -- Validation rules
  validation_rules JSONB DEFAULT '{}',
  -- Example: {"min": 0, "max": 999999999, "format": "currency"}
  
  -- Linkage rules
  creates_entity_link BOOLEAN DEFAULT false,
  link_target_table TEXT,            -- If true, link to this table
  
  PRIMARY KEY (domain, entity_type, canonical_field)
);

-- Spine-only rule: (domain, entity_type) must resolve to an actual Spine table
-- (e.g. SALES + opportunity → sal_opportunities or sales_deals per migration).
-- canonical_field must be a column name in that table. source_object_map is
-- connector-specific path only.

-- Index for Loader lookups
CREATE INDEX idx_canonical_source_lookup 
ON iw_canonical_fields USING GIN (source_object_map);
```

### Example Field Mappings

```sql
-- Sales: Deal ARR field
INSERT INTO iw_canonical_fields VALUES (
  'SALES', 'opportunity', 'arr', 'BIGINT', true, false,
  '{"HubSpot": "deal.amount", "Salesforce": "Amount", "Pipedrive": "value"}',
  '{"min": 0}',
  false, null
);

-- CSM: Account Health Score
INSERT INTO iw_canonical_fields VALUES (
  'CSM', 'account', 'health_score', 'INTEGER', false, false,
  '{"HubSpot": "deal.hs_health", "Salesforce": "Account.Health_Score__c", "Gainsight": "health"}',
  '{"min": 0, "max": 100}',
  false, null
);

-- Finance: Invoice Amount
INSERT INTO iw_canonical_fields VALUES (
  'FINANCE', 'invoice', 'total_usd', 'NUMERIC(15,2)', true, false,
  '{"QuickBooks": "TotalAmt", "Stripe": "amount", "NetSuite": "amount"}',
  '{"min": 0}',
  false, null
);

-- Cross-Domain Link: Deal → Contract
INSERT INTO iw_canonical_fields VALUES (
  'SALES', 'opportunity', 'contract_id', 'UUID', false, false,
  '{"Salesforce": "ContractId", "HubSpot": "deal.contract_id"}',
  '{}',
  true, 'leg_contracts'  -- Creates cross-link
);
```

### Loader Stage 8: Sectorize (Writing to Spine)

```typescript
// services/normalizer/src/stages/sectorize.ts

import { createClient } from '@supabase/supabase-js';

interface SectorizeMessage {
  tenant_id: string;
  entities: Array<{
    domain: string;
    entity_type: string;
    canonical_fields: Record<string, any>;
    source_id: string;
    source_system: string;
  }>;
  trace_id: string;
}

export async function sectorize(msg: SectorizeMessage, env: Env) {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  
  for (const entity of msg.entities) {
    // 1. Determine target table from domain + entity_type
    const tableName = getDomainTableName(entity.domain, entity.entity_type);
    
    // 2. Map canonical fields to table columns
    const { data: fieldMap } = await supabase
      .from('iw_canonical_fields')
      .select('canonical_field, field_type, creates_entity_link, link_target_table')
      .eq('domain', entity.domain)
      .eq('entity_type', entity.entity_type);
    
    // 3. Transform and validate
    const rowData = transformToRowData(entity.canonical_fields, fieldMap);
    
    // 4. Upsert into Spine table
    const { data: spineRecord, error } = await supabase
      .from(tableName)
      .upsert({
        ...rowData,
        tenant_id: msg.tenant_id,
        source_system: entity.source_system,
        source_id: entity.source_id,
        last_synced_at: new Date().toISOString(),
        _metadata: {
          trace_id: msg.trace_id,
          sync_version: 'v2'
        }
      }, {
        onConflict: 'tenant_id,source_system,source_id'
      })
      .select()
      .single();
    
    if (error) throw error;
    
    // 5. Create cross-domain links if applicable
    for (const field of fieldMap || []) {
      if (field.creates_entity_link && rowData[field.canonical_field]) {
        await supabase.from('iw_cross_links').upsert({
          tenant_id: msg.tenant_id,
          source_table: tableName,
          source_id: spineRecord.id,
          target_table: field.link_target_table,
          target_id: rowData[field.canonical_field],
          link_type: 'RELATED',
          confidence: 1.0,
          created_by: 'loader'
        });
      }
    }
    
    // 6. Update Entity 360 cache
    await refreshEntity360(spineRecord.id, env);
    
    // 7. Emit signal for Intelligence layer
    await env.SIGNAL_QUEUE.send({
      signal_id: crypto.randomUUID(),
      tenant_id: msg.tenant_id,
      spine_id: spineRecord.id,
      spine_table: tableName,
      event_type: 'ENTITY_UPDATED',
      timestamp: Date.now()
    });
  }
}

function getDomainTableName(domain: string, entityType: string): string {
  const prefix = domain.toLowerCase().substring(0, 3);
  return `${prefix}_${entityType}s`; // e.g., 'sal_opportunities'
}

async function refreshEntity360(spineId: string, env: Env) {
  // Trigger Entity 360 refresh RPC
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/refresh_entity360_entity`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ entity_id: spineId })
  });
  
  if (!response.ok) {
    console.error('Failed to refresh Entity 360:', await response.text());
  }
}
```

---

## 2. Context Extraction → Spine

### Document/Email Ingestion Flow

```typescript
// services/intelligence/src/context-extractor.ts

interface ContextExtractionInput {
  tenant_id: string;
  content_type: 'note' | 'email' | 'chat' | 'document';
  content: string;
  author_id: string;
  timestamp: string;
  source: string; // 'notion', 'gmail', 'slack', etc.
  parent_id?: string; // For threads
}

export async function extractContext(input: ContextExtractionInput, env: Env) {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  
  // 1. Store raw context
  const { data: extraction } = await supabase
    .from('context_extractions')
    .insert({
      tenant_id: input.tenant_id,
      content_type: input.content_type,
      raw_content: input.content,
      author_id: input.author_id,
      source_system: input.source,
      extracted_at: input.timestamp
    })
    .select()
    .single();
  
  // 2. AI extraction (entity linking, intent, topics)
  const extractionResult = await callAIExtraction(input.content, env);
  
  // 3. Update with extraction results
  await supabase
    .from('context_extractions')
    .update({
      extracted_entities: extractionResult.entities,
      extracted_intent: extractionResult.intent,
      extracted_topics: extractionResult.topics,
      sentiment: extractionResult.sentiment,
      action_items: extractionResult.actionItems,
      linked_entity_ids: extractionResult.linkedEntities.map(e => e.id)
    })
    .eq('id', extraction.id);
  
  // 4. Update linked Spine entities
  for (const entity of extractionResult.linkedEntities) {
    // Link context to entity
    await supabase.from('entity_context_links').insert({
      tenant_id: input.tenant_id,
      context_id: extraction.id,
      entity_table: entity.table,
      entity_id: entity.id,
      link_confidence: entity.confidence,
      link_method: 'ai_extraction'
    });
    
    // Update entity with context summary
    await updateEntityWithContext(entity, extractionResult, env);
  }
  
  // 5. If intent is RISK or ESCALATION, update risk registers
  if (extractionResult.intent?.type === 'RISK') {
    for (const entity of extractionResult.linkedEntities) {
      await supabase.from('cs_risk_register').insert({
        tenant_id: input.tenant_id,
        account_id: entity.id,
        risk_type: extractionResult.intent.subtype || 'GENERAL',
        risk_description: extractionResult.topics.join(', '),
        source_context_id: extraction.id,
        risk_level: extractionResult.sentiment < -0.5 ? 'HIGH' : 'MEDIUM',
        status: 'OPEN'
      });
    }
  }
  
  // 6. Emit signal for Intelligence layer
  await env.SIGNAL_QUEUE.send({
    signal_id: crypto.randomUUID(),
    tenant_id: input.tenant_id,
    context_extraction_id: extraction.id,
    event_type: 'CONTEXT_EXTRACTED',
    linked_entities: extractionResult.linkedEntities,
    timestamp: Date.now()
  });
  
  return extraction;
}

async function callAIExtraction(content: string, env: Env): Promise<ExtractionResult> {
  // Call your AI service for entity extraction
  const response = await fetch(`${env.AI_SERVICE_URL}/v1/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content,
      extract: ['entities', 'intent', 'topics', 'sentiment', 'action_items'],
      entity_types: ['account', 'contact', 'deal', 'invoice', 'project']
    })
  });
  
  return response.json();
}
```

---

## 3. Spine → Entity 360 → Intelligence

### Entity 360 View

```sql
-- Create comprehensive Entity 360 view
CREATE OR REPLACE VIEW v_entity_360 AS
WITH account_base AS (
  SELECT 
    a.account_id,
    a.tenant_id,
    a.account_name,
    a.arr,
    a.health_score,
    a.renewal_date,
    a.renewal_risk_level,
    a.domain as primary_domain
  FROM cs_account_master a
),
sales_data AS (
  SELECT 
    s.account_id,
    COUNT(*) as open_opportunities,
    SUM(CASE WHEN s.stage_name = 'Closed Won' THEN s.arr ELSE 0 END) as won_arr,
    SUM(CASE WHEN s.forecast_category = 'Commit' THEN s.arr ELSE 0 END) as committed_pipeline
  FROM sal_opportunities s
  WHERE s.is_closed = false
  GROUP BY s.account_id
),
finance_data AS (
  SELECT 
    f.account_id,
    COUNT(*) as open_invoices,
    SUM(f.balance_usd) as total_owed,
    SUM(CASE WHEN f.aging_bucket = 'OVER_90' THEN f.balance_usd ELSE 0 END) as overdue_90_plus,
    AVG(f.dso_days) as avg_dso
  FROM fin_invoice_headers f
  WHERE f.status IN ('OPEN', 'OVERDUE')
  GROUP BY f.account_id
),
support_data AS (
  SELECT 
    t.account_id,
    COUNT(*) as open_tickets,
    AVG(t.sla_compliance) as avg_sla_compliance,
    AVG(t.csat_score) as avg_csat
  FROM cx_tickets t
  WHERE t.status NOT IN ('CLOSED', 'RESOLVED')
  GROUP BY t.account_id
),
context_data AS (
  SELECT 
    ecl.entity_id as account_id,
    COUNT(*) as recent_context_count,
    MAX(ce.extracted_at) as last_context_date,
    ARRAY_AGG(DISTINCT ce.extracted_intent->>'type') as recent_intents
  FROM entity_context_links ecl
  JOIN context_extractions ce ON ecl.context_id = ce.id
  WHERE ce.extracted_at > NOW() - INTERVAL '30 days'
  GROUP BY ecl.entity_id
)
SELECT 
  ab.*,
  sd.open_opportunities,
  sd.won_arr,
  sd.committed_pipeline,
  fd.open_invoices,
  fd.total_owed,
  fd.overdue_90_plus,
  fd.avg_dso,
  sup.open_tickets,
  sup.avg_sla_compliance,
  sup.avg_csat,
  cd.recent_context_count,
  cd.last_context_date,
  cd.recent_intents
FROM account_base ab
LEFT JOIN sales_data sd ON ab.account_id = sd.account_id
LEFT JOIN finance_data fd ON ab.account_id = fd.account_id
LEFT JOIN support_data sup ON ab.account_id = sup.account_id
LEFT JOIN context_data cd ON ab.account_id = cd.account_id;
```

### Intelligence Layer Queries the View

```typescript
// services/intelligence/src/cognitive-brain.ts

interface IntelligenceQuery {
  tenant_id: string;
  entity_id: string;
  query_type: 'risk_assessment' | 'recommendation' | 'summary';
}

export async function generateIntelligence(query: IntelligenceQuery, env: Env) {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  
  // 1. Get Entity 360 data
  const { data: entity360 } = await supabase
    .from('v_entity_360')
    .select('*')
    .eq('tenant_id', query.tenant_id)
    .eq('account_id', query.entity_id)
    .single();
  
  if (!entity360) throw new Error('Entity not found');
  
  // 2. Get cross-domain links
  const { data: crossLinks } = await supabase
    .from('iw_cross_links')
    .select('*')
    .eq('source_id', query.entity_id);
  
  // 3. Get recent context
  const { data: recentContext } = await supabase
    .from('context_extractions')
    .select('*')
    .eq('linked_entity_ids', query.entity_id)
    .order('extracted_at', { ascending: false })
    .limit(10);
  
  // 4. Generate intelligence based on query type
  switch (query.query_type) {
    case 'risk_assessment':
      return generateRiskAssessment(entity360, crossLinks, recentContext, env);
    case 'recommendation':
      return generateRecommendations(entity360, crossLinks, recentContext, env);
    case 'summary':
      return generateSummary(entity360, crossLinks, recentContext);
  }
}

async function generateRiskAssessment(
  entity360: any, 
  crossLinks: any[], 
  context: any[], 
  env: Env
) {
  // Build risk factors from Spine data
  const riskFactors = [];
  
  if (entity360.health_score < 50) {
    riskFactors.push({
      type: 'HEALTH_DECLINE',
      severity: 'HIGH',
      evidence: `Health score: ${entity360.health_score}`,
      recommendation: 'Immediate executive engagement required'
    });
  }
  
  if (entity360.overdue_90_plus > 0) {
    riskFactors.push({
      type: 'PAYMENT_DELINQUENCY',
      severity: 'HIGH',
      evidence: `$${entity360.overdue_90_plus} overdue 90+ days`,
      recommendation: 'Finance escalation and payment plan'
    });
  }
  
  if (entity360.avg_csat < 3.5) {
    riskFactors.push({
      type: 'SATISFACTION_DECLINE',
      severity: 'MEDIUM',
      evidence: `CSAT: ${entity360.avg_csat}`,
      recommendation: 'Support health check and recovery plan'
    });
  }
  
  // Check context for risk signals
  const riskContext = context.filter(c => 
    c.extracted_intent?.type === 'RISK' || 
    c.sentiment < -0.5
  );
  
  if (riskContext.length > 0) {
    riskFactors.push({
      type: 'CONTEXTUAL_RISK',
      severity: 'MEDIUM',
      evidence: `${riskContext.length} recent risk signals in notes/emails`,
      recommendation: 'Review recent communications'
    });
  }
  
  // AI synthesis
  const aiAssessment = await callAISynthesis({
    entity360,
    riskFactors,
    context: riskContext.map(c => c.raw_content).join('\n---\n')
  }, env);
  
  return {
    overall_risk: calculateOverallRisk(riskFactors),
    risk_factors: riskFactors,
    ai_summary: aiAssessment.summary,
    recommended_actions: aiAssessment.actions
  };
}
```

---

## 4. Intelligence → Actions → Spine

### Action Proposals Table

```sql
CREATE TABLE intelligence_action_proposals (
  proposal_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES iw_tenants(id),
  
  -- Linkage
  spine_table TEXT NOT NULL,
  spine_id UUID NOT NULL,
  
  -- Proposal
  proposal_type TEXT NOT NULL, -- 'EXECUTIVE_ESCALATION', 'RENEWAL_DISCOUNT', etc.
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence JSONB NOT NULL DEFAULT '{}', -- What Spine data triggered this
  
  -- Governance
  risk_level TEXT CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  requires_approval BOOLEAN DEFAULT false,
  approver_role TEXT, -- 'CS_MANAGER', 'VP_CS', 'CFO', etc.
  
  -- Status
  status TEXT DEFAULT 'PENDING' CHECK (status IN (
    'PENDING', 'APPROVED', 'REJECTED', 'EXECUTED', 'EXPIRED'
  )),
  
  -- Execution
  action_payload JSONB, -- What to execute when approved
  execution_result JSONB, -- Log of what was done
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  approved_at TIMESTAMP,
  executed_at TIMESTAMP,
  
  -- Audit
  created_by TEXT DEFAULT 'AI',
  approved_by UUID REFERENCES iw_users(id),
  rejected_reason TEXT
);

-- Index for HITL queue
CREATE INDEX idx_action_proposals_pending 
ON intelligence_action_proposals(tenant_id, status, risk_level) 
WHERE status = 'PENDING';
```

### HITL Queue Integration

```typescript
// services/intelligence/src/hitl-queue.ts

export async function createActionProposal(
  proposal: ActionProposalInput,
  env: Env
) {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  
  // 1. Check governance rules
  const governanceCheck = await checkGovernanceRules(proposal, env);
  
  // 2. Create proposal
  const { data: created } = await supabase
    .from('intelligence_action_proposals')
    .insert({
      tenant_id: proposal.tenant_id,
      spine_table: proposal.spine_table,
      spine_id: proposal.spine_id,
      proposal_type: proposal.type,
      title: proposal.title,
      description: proposal.description,
      evidence: proposal.evidence,
      risk_level: proposal.risk_level,
      requires_approval: governanceCheck.requires_approval,
      approver_role: governanceCheck.approver_role,
      action_payload: proposal.action_payload,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    })
    .select()
    .single();
  
  // 3. If doesn't require approval, execute immediately
  if (!governanceCheck.requires_approval) {
    await executeActionProposal(created, env);
    return { ...created, status: 'EXECUTED' };
  }
  
  // 4. Notify via real-time
  await env.SIGNAL_QUEUE.send({
    signal_id: crypto.randomUUID(),
    tenant_id: proposal.tenant_id,
    event_type: 'ACTION_PROPOSAL_CREATED',
    proposal_id: created.proposal_id,
    requires_approval: true,
    timestamp: Date.now()
  });
  
  return created;
}

export async function approveActionProposal(
  proposalId: string,
  approverId: string,
  env: Env
) {
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);
  
  // 1. Update status
  const { data: proposal } = await supabase
    .from('intelligence_action_proposals')
    .update({
      status: 'APPROVED',
      approved_by: approverId,
      approved_at: new Date().toISOString()
    })
    .eq('proposal_id', proposalId)
    .select()
    .single();
  
  // 2. Execute the action
  const result = await executeActionProposal(proposal, env);
  
  // 3. Update execution result
  await supabase
    .from('intelligence_action_proposals')
    .update({
      status: 'EXECUTED',
      executed_at: new Date().toISOString(),
      execution_result: result
    })
    .eq('proposal_id', proposalId);
  
  // 4. Log to Spine (for audit trail)
  await supabase.from('spine_decisions').insert({
    tenant_id: proposal.tenant_id,
    spine_table: proposal.spine_table,
    spine_id: proposal.spine_id,
    decision_type: 'ACTION_EXECUTED',
    decision_data: {
      proposal_type: proposal.proposal_type,
      proposal_id: proposal.proposal_id,
      executed_by: 'SYSTEM',
      approved_by: approverId
    },
    created_at: new Date().toISOString()
  });
  
  // 5. Emit completion signal
  await env.SIGNAL_QUEUE.send({
    signal_id: crypto.randomUUID(),
    tenant_id: proposal.tenant_id,
    event_type: 'ACTION_COMPLETED',
    proposal_id: proposalId,
    result: result,
    timestamp: Date.now()
  });
  
  return result;
}

async function executeActionProposal(proposal: any, env: Env) {
  const actions = proposal.action_payload?.actions || [];
  const results = [];
  
  for (const action of actions) {
    switch (action.type) {
      case 'CREATE_CALENDAR_EVENT':
        results.push(await createCalendarEvent(action, env));
        break;
      case 'CREATE_TICKET':
        results.push(await createSupportTicket(action, env));
        break;
      case 'SEND_EMAIL':
        results.push(await sendEmail(action, env));
        break;
      case 'UPDATE_SPINE_FIELD':
        results.push(await updateSpineField(action, env));
        break;
      case 'CREATE_ENGAGEMENT':
        results.push(await createEngagementLog(action, env));
        break;
    }
  }
  
  return results;
}
```

---

## 5. Real-time Updates to UI

### SignalStreamDO

```typescript
// services/intelligence/src/signal-stream-do.ts

import { DurableObject } from 'cloudflare:workers';

export class SignalStreamDO extends DurableObject {
  private sessions: Map<WebSocket, Set<string>> = new Map();
  
  async fetch(request: Request) {
    const url = new URL(request.url);
    
    if (url.pathname === '/ws') {
      const [client, server] = Object.values(new WebSocketPair());
      
      // Get tenant subscriptions from query params
      const tenantIds = url.searchParams.get('tenants')?.split(',') || [];
      
      this.sessions.set(server, new Set(tenantIds));
      
      server.accept();
      
      server.addEventListener('close', () => {
        this.sessions.delete(server);
      });
      
      return new Response(null, { status: 101, webSocket: client });
    }
    
    if (url.pathname === '/broadcast' && request.method === 'POST') {
      const signal = await request.json();
      
      // Broadcast to all sessions subscribed to this tenant
      for (const [ws, tenantIds] of this.sessions) {
        if (tenantIds.has(signal.tenant_id)) {
          ws.send(JSON.stringify(signal));
        }
      }
      
      return new Response('OK');
    }
    
    return new Response('Not found', { status: 404 });
  }
}
```

### Frontend Subscription

```typescript
// apps/web/src/hooks/use-spine-signals.ts

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useSpineSignals(tenantIds: string[]) {
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  
  useEffect(() => {
    if (tenantIds.length === 0) return;
    
    const wsUrl = `${import.meta.env.VITE_WS_URL}/ws?tenants=${tenantIds.join(',')}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    
    ws.onmessage = (event) => {
      const signal = JSON.parse(event.data);
      
      switch (signal.event_type) {
        case 'ENTITY_UPDATED':
          // Invalidate Entity 360 cache
          queryClient.invalidateQueries({
            queryKey: ['entity360', signal.spine_table, signal.spine_id]
          });
          break;
          
        case 'ACTION_PROPOSAL_CREATED':
          // Add to notification queue
          queryClient.invalidateQueries({
            queryKey: ['actionProposals', signal.tenant_id]
          });
          break;
          
        case 'ACTION_COMPLETED':
          // Refresh entity data
          queryClient.invalidateQueries({
            queryKey: ['entity360']
          });
          break;
          
        case 'CONTEXT_EXTRACTED':
          // Update context timeline
          queryClient.invalidateQueries({
            queryKey: ['entityContext', signal.tenant_id]
          });
          break;
      }
    };
    
    return () => {
      ws.close();
    };
  }, [tenantIds, queryClient]);
  
  return wsRef;
}
```

---

## 6. Summary: The Complete Spine Loop

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         THE SPINE LOOP (One Cycle)                          │
└─────────────────────────────────────────────────────────────────────────────┘

1. INGESTION
   ├─ Salesforce webhook → Loader Stage 1-8 → sales_deals table
   ├─ Daily note written → Context Extractor → context_extractions table
   └─ Email received → Entity linking → entity_context_links table
   
2. SPINE UPDATE
   ├─ sales_deals.arr = $180K
   ├─ cs_account_master.health_score updated
   ├─ iw_cross_links: deal ──contract──→ contract
   └─ Entity 360 view refreshed
   
3. SIGNAL EMITTED
   └─ SIGNAL_QUEUE: { spine_id, event_type: 'ENTITY_UPDATED' }
   
4. INTELLIGENCE PROCESSING
   ├─ Signal received by Intelligence Worker
   ├─ Query v_entity_360 for full context
   ├─ AI analysis: "Multiple risk signals detected"
   └─ Generate action_proposal
   
5. GOVERNANCE CHECK
   ├─ Check policies (risk_level=HIGH → requires VP approval)
   └─ Update proposal: requires_approval = true
   
6. HITL QUEUE
   ├─ Proposal added to actions table
   ├─ WebSocket broadcast to UI
   └─ User sees: "🔴 Executive Escalation Recommended"
   
7. USER ACTION
   ├─ User clicks [Approve]
   └─ POST /v1/cognitive/govern/approve
   
8. EXECUTION
   ├─ Calendar event created
   ├─ Support ticket escalated
   ├─ Email sent to CSM
   └─ Spine updated: engagement_log entry
   
9. FEEDBACK LOOP
   ├─ New signal: ACTION_COMPLETED
   ├─ Entity 360 refreshed
   └─ UI updated with "Escalation In Progress"
   
10. REPEAT
    └─ Continue monitoring... next signal triggers next cycle

╔═══════════════════════════════════════════════════════════════════════════════╗
║                           KEY TAKEAWAYS                                       ║
╚═══════════════════════════════════════════════════════════════════════════════╝

✓ Every data point flows THROUGH the Spine
✓ Every context item LINKS to Spine entities
✓ Every intelligence query reads FROM the Spine
✓ Every action WRITES back to the Spine
✓ Real-time signals keep everything in sync
✓ The Spine is the SINGLE SOURCE OF TRUTH
```

