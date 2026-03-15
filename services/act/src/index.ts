import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
    // Primary data source (truth database)
    SUPABASE_URL: string;
    SUPABASE_SERVICE_KEY: string;

    // Edge cache (D1) — used for cached projections, idempotency, and sync cursors
    DB: D1Database;

    GOVERN?: Fetcher;
    THINK?: Fetcher;
    STORE?: Fetcher;
    CONNECTOR?: Fetcher;
    PIPELINE?: Fetcher;

    ENVIRONMENT: string;
    SERVICE_SECRET?: string;
};

// ============================================================================
// Supabase Query Helper (Truth Database)
// ============================================================================
async function supabaseQuery(
    url: string,
    key: string,
    table: string,
    query: string
): Promise<any[]> {
    try {
        const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
            headers: {
                'apikey': key,
                'Authorization': `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
        });

        if (!res.ok) {
            console.error(`Supabase query failed: ${res.status} ${res.statusText}`);
            return [];
        }

        return res.json();
    } catch (err: any) {
        console.error(`Supabase fetch error: ${err.message}`);
        return [];
    }
}

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

app.get('/health', (c) => c.json({ service: 'Act Layer (Agents)', status: 'operational', database: 'Supabase (truth) + D1 (edge cache)' }));

/**
 * Execute an Action — supports two formats:
 * (1) HITL path: action_id + approval_token from actions table (workflow handleApproval → ACT_QUEUE)
 * (2) Think path: action_proposal_id from action_proposals table
 */
app.post('/execute', async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const tenantId = c.req.header('x-tenant-id') || (body as any).tenant_id;
    const correlationId = c.req.header('x-correlation-id') || crypto.randomUUID();
    const approvalToken = (body as any).approval_token || c.req.header('x-approval-token');

    if (!tenantId) return c.json({ error: 'x-tenant-id required' }, 400);

    const actionId = (body as any).action_id;
    const actionProposalId = (body as any).action_proposal_id;

    try {
        let proposal: any;
        let source: 'actions' | 'action_proposals';

        // Path 1: HITL — from actions table (workflow handleApproval → ACT_QUEUE)
        if (actionId) {
            const actions = await supabaseQuery(
                c.env.SUPABASE_URL,
                c.env.SUPABASE_SERVICE_KEY,
                'actions',
                `id=eq.${actionId}&tenant_id=eq.${tenantId}`
            );
            const row = actions?.[0];
            if (!row) return c.json({ error: 'Action not found' }, 404);
            if (row.status !== 'approved') return c.json({ error: 'Action not approved' }, 403);
            if (!approvalToken || row.approval_token !== approvalToken) {
                return c.json({ error: 'Invalid or missing approval token' }, 403);
            }
            proposal = {
                id: row.id,
                action_type: row.action_type || row.type,
                target_tool: row.target_tool || 'spine',
                parameters: row.parameters || row.payload || {},
                entity_id: row.payload?.entity_id || row.payload?.spine_id,
                entity_type: row.payload?.entity_type,
            };
            source = 'actions';
        }
        // Path 2: Think — from action_proposals table
        else if (actionProposalId) {
            const proposals = await supabaseQuery(
                c.env.SUPABASE_URL,
                c.env.SUPABASE_SERVICE_KEY,
                'action_proposals',
                `id=eq.${actionProposalId}&tenant_id=eq.${tenantId}`
            );
            proposal = proposals?.[0];
            if (!proposal) return c.json({ error: 'Action proposal not found in Spine' }, 404);
            source = 'action_proposals';
        } else {
            return c.json({ error: 'action_id or action_proposal_id required' }, 400);
        }

        // 1.5. MANDATORY GOVERNANCE CHECK (Service Binding)
        if (!c.env.GOVERN) {
            return c.json({ error: 'Governance service unavailable — execution denied (fail-safe)' }, 503);
        }

        const govCheck = await c.env.GOVERN.fetch('http://internal/v1/check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-tenant-id': tenantId,
                'x-user-id': 'system-agent',
                'x-correlation-id': correlationId,
                'x-service-auth': c.env.SERVICE_SECRET || 'internal-default'
            },
            body: JSON.stringify({
                action_type: proposal.action_type,
                priority: proposal.priority || 'medium',
                parameters: typeof proposal.parameters === 'string' ? JSON.parse(proposal.parameters) : proposal.parameters
            })
        });

        if (govCheck.ok) {
            const checkResult = await govCheck.json() as any;
            if (!checkResult.data?.allowed) {
                return c.json({
                    error: 'Governance Denied',
                    reason: checkResult.data?.reason || 'Policy violation'
                }, 403);
            }
        } else {
            // If governance service is down/failing, we fail-safe (deny) in production
            return c.json({ error: 'Governance Check Failed' }, 503);
        }

        const entityId = source === 'actions' ? actionId : actionProposalId;

        // 2. Log "Execution Attempt" to Spine
        const runId = crypto.randomUUID();
        try {
            await c.env.DB.prepare(`
                INSERT INTO audit_logs (id, tenant_id, actor_id, actor_type, action, entity_type, entity_id, metadata)
                VALUES (?, ?, 'act-engine', 'engine', 'execution_started', ?, ?, ?)
            `).bind(
                crypto.randomUUID(),
                tenantId,
                source,
                entityId,
                JSON.stringify({ runId, correlationId })
            ).run();
        } catch { /* D1 may not have audit_logs; non-blocking */ }

        // 3. Execute via Connector (real write-back to external tools)
        let executionResult: any = { success: true, run_id: runId, executed_at: new Date().toISOString() };
        const targetTool = proposal.target_tool || proposal.action_type?.split('.')[0];
        const params = typeof proposal.parameters === 'string' ? JSON.parse(proposal.parameters) : (proposal.parameters || {});

        if (c.env.CONNECTOR && targetTool && targetTool !== 'spine') {
            try {
                const connectorRes = await c.env.CONNECTOR.fetch(new Request('http://connector/api/v1/connector/execute', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-tenant-id': tenantId,
                        'x-correlation-id': correlationId,
                    },
                    body: JSON.stringify({
                        provider: targetTool,
                        action: proposal.action_type,
                        parameters: params,
                        entity_id: proposal.entity_id,
                    }),
                }));

                if (connectorRes.ok) {
                    const connResult = await connectorRes.json() as any;
                    executionResult = { ...executionResult, connector_result: connResult };
                } else {
                    executionResult.connector_error = `Connector returned ${connectorRes.status}`;
                    executionResult.success = false;
                }
            } catch (connErr: any) {
                console.warn(`[Act] Connector execution failed: ${connErr.message}`);
                executionResult.connector_error = connErr.message;
            }
        }

        // 4. Re-ingest result into pipeline (REPEAT — closes the loop)
        if (c.env.PIPELINE && executionResult.success) {
            try {
                await c.env.PIPELINE.fetch(new Request('http://pipeline/api/write', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-tenant-id': tenantId,
                    },
                    body: JSON.stringify({
                        entity_type: proposal.entity_type || 'action_result',
                        source: 'act-engine',
                        data: {
                            action_id: entityId,
                            action_type: proposal.action_type,
                            result: executionResult,
                            executed_at: executionResult.executed_at,
                        },
                    }),
                }));
                console.log(`[Act] Re-ingested execution result to pipeline (REPEAT loop)`);
            } catch (pipeErr: any) {
                console.warn(`[Act] Pipeline re-ingestion failed: ${pipeErr.message}`);
            }
        }

        // 5. Update Supabase with execution result
        try {
            await fetch(`${c.env.SUPABASE_URL}/rest/v1/actions?id=eq.${entityId}&tenant_id=eq.${tenantId}`, {
                method: 'PATCH',
                headers: {
                    apikey: c.env.SUPABASE_SERVICE_KEY,
                    Authorization: `Bearer ${c.env.SUPABASE_SERVICE_KEY}`,
                    'Content-Type': 'application/json',
                    Prefer: 'return=minimal',
                },
                body: JSON.stringify({
                    status: executionResult.success ? 'executed' : 'execution_failed',
                    payload: { ...params, execution_result: executionResult },
                }),
            });
        } catch { /* non-blocking */ }

        // 6. Audit trail
        try {
            await c.env.DB.prepare(`
                INSERT INTO audit_logs (id, tenant_id, actor_id, actor_type, action, entity_type, entity_id, metadata)
                VALUES (?, ?, 'act-engine', 'engine', 'execution_completed', ?, ?, ?)
            `).bind(
                crypto.randomUUID(),
                tenantId,
                source,
                entityId,
                JSON.stringify(executionResult)
            ).run();
        } catch { /* non-blocking */ }

        return c.json(executionResult);
    } catch (err: any) {
        return c.json({ error: 'Execution failed', message: err.message }, 500);
    }
});

/**
 * Get Action Proposals for a Situation
 * v3.6: Query from Supabase (truth database)
 */
app.get('/proposals/:situation_id', async (c) => {
    const situationId = c.req.param('situation_id');

    // Query Supabase (truth database)
    const results = await supabaseQuery(
        c.env.SUPABASE_URL,
        c.env.SUPABASE_SERVICE_KEY,
        'action_proposals',
        `situation_id=eq.${situationId}&order=proposal_rank.asc`
    );

    return c.json({ success: true, data: results });
});

export default app;
