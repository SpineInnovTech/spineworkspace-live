/**
 * Projection Facade Adapters
 * 
 * Adapts existing projection handlers from gateway/projections.ts
 * into the Facade pattern for consistency.
 * 
 * Each adapter wraps an existing projection handler and converts it
 * to the IProjectionFacade interface.
 */

import { IProjectionFacade, ProjectionContext } from '../types'
import { ServiceClientFactory } from '../service-clients'

/**
 * MorningContextFacade - adapts handleMorningContext
 * Per Platform Thesis §3: The LOOP's Observe → Understand stage
 * Used by: /desk (morning briefing)
 * Returns: signals, agenda, commitments, renewals, proposals
 */
export class MorningContextFacade implements IProjectionFacade {
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()
  private workspaceClient = ServiceClientFactory.getWorkspaceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      // Per Thesis §17: Data flow - observe signals and proposals
      const [signalsResult, proposalsResult, tasksResult] = await Promise.allSettled([
        this.intelligenceClient.getSignals(context.workspace_id, 10),
        this.intelligenceClient.getProposals(context.workspace_id, 5),
        this.workspaceClient.getTasks(context.workspace_id, context.user_id, context.role),
      ])

      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []
      const proposals = proposalsResult.status === 'fulfilled' ? proposalsResult.value : []
      const tasks = tasksResult.status === 'fulfilled' ? tasksResult.value : []

      // Filter for morning context (high priority, overdue, upcoming)
      const overdue = tasks.filter(t => new Date(t.due_date) < new Date())
      const upcoming = tasks.filter(t => {
        const dueDate = new Date(t.due_date)
        const now = new Date()
        return dueDate >= now && dueDate <= new Date(now.getTime() + 86400000) // Next 24 hours
      })

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        signals: signals.filter(s => ['risk', 'opportunity'].includes(s.type)).slice(0, 5),
        agenda: upcoming.slice(0, 5),
        commitments: tasks.filter(t => t.priority === 'high' && t.status === 'pending').slice(0, 3),
        renewals: proposals.filter(p => p.type === 'renewal').slice(0, 3),
        proposals_pending: proposals.length,
        proposals_preview: proposals.slice(0, 2),
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[v0] MorningContextFacade error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        signals: [],
        agenda: [],
        commitments: [],
        renewals: [],
        proposals_pending: 0,
        proposals_preview: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * Entity360Facade - adapts handleEntity360
 * Per Platform Thesis §5: Adaptive Spine assembles Entity360
 * Per Platform Thesis §6: Memory compounds context
 * Used by: /entity360/:id (cognitive assembly)
 * Returns: spine, memory, signals, twin_insight
 */
export class Entity360Facade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    const entityId = context.entity_id || context.workspace_id
    
    try {
      // Per Thesis §5: Assemble Entity360 from Spine
      const [spineResult, memoryResult, signalsResult] = await Promise.allSettled([
        this.spineClient.getEntity360(entityId),
        this.spineClient.getMemory(entityId, 20),
        this.intelligenceClient.getSignals(entityId, 10),
      ])

      const spine = spineResult.status === 'fulfilled' ? spineResult.value : null
      const memory = memoryResult.status === 'fulfilled' ? memoryResult.value : []
      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []

      // Per Thesis §7: Twin reasons over context to generate insight
      const twinInsight = spine ? {
        entity_type: spine.entity_type,
        health: spine.health_score,
        next_action: `Review entity ${spine.name}`,
        confidence: 0.85,
      } : null

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        spine: spine,
        memory: memory.slice(0, 10),
        signals: signals.slice(0, 5),
        twin_insight: twinInsight,
        assembled_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[v0] Entity360Facade error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        spine: null,
        memory: [],
        signals: [],
        twin_insight: null,
        assembled_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * GovernanceBoardFacade - adapts handleGovernanceBoard
 * Used by: /governance (collaboration workbench)
 * Returns: proposals, decisions (audit log), policies, pending approvals
 * Routes: /v1/proposals → govern, /v1/pending → govern, /v1/policies → govern, /v1/audit → govern
 */
export class GovernanceBoardFacade implements IProjectionFacade {
  private governanceClient = ServiceClientFactory.getGovernanceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      const [proposalsResult, pendingResult, policiesResult, auditResult] = await Promise.allSettled([
        this.governanceClient.listProposals(context.tenant_id),
        this.governanceClient.getPendingApprovals(context.tenant_id),
        this.governanceClient.listPolicies(context.tenant_id),
        this.governanceClient.getAuditLog(context.tenant_id, { limit: '10' }),
      ])

      const proposals = proposalsResult.status === 'fulfilled' ? proposalsResult.value : []
      const pending = pendingResult.status === 'fulfilled' ? pendingResult.value : []
      const policies = policiesResult.status === 'fulfilled' ? policiesResult.value : []
      const auditLog = auditResult.status === 'fulfilled' ? auditResult.value : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        proposals: proposals.slice(0, 10),
        proposals_pending: proposals.filter(p => p.status === 'pending_approval').length,
        decisions_recent: auditLog.slice(0, 5),
        promotions_pending: pending.slice(0, 5),
        policies: policies.slice(0, 10),
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[GovernanceBoardFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        proposals: [],
        proposals_pending: 0,
        decisions_recent: [],
        promotions_pending: [],
        policies: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * InboxFacade - adapts handleInbox
 * Used by: /inbox (unified queue)
 * Returns: signals + pending proposals + pending approvals merged into one prioritised queue
 * Routes: /v1/insights → intelligence, /v1/proposals → govern, /v1/pending → govern
 */
export class InboxFacade implements IProjectionFacade {
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()
  private governanceClient = ServiceClientFactory.getGovernanceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      const [signalsResult, proposalsResult, pendingResult] = await Promise.allSettled([
        this.intelligenceClient.getSignals(context.workspace_id, 20),
        this.governanceClient.listProposals(context.tenant_id, 'pending_approval'),
        this.governanceClient.getPendingApprovals(context.tenant_id),
      ])

      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []
      const proposals = proposalsResult.status === 'fulfilled' ? proposalsResult.value : []
      const pending = pendingResult.status === 'fulfilled' ? pendingResult.value : []

      // Merge into unified inbox items with type tagging
      const items = [
        ...signals.map(s => ({ ...s, inbox_type: 'signal', priority: s.severity === 'high' ? 1 : s.severity === 'medium' ? 2 : 3 })),
        ...proposals.map(p => ({ ...p, inbox_type: 'proposal', priority: 1 })),
        ...pending.map(a => ({ ...a, inbox_type: 'approval', priority: 1 })),
      ].sort((a, b) => a.priority - b.priority)

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        items: items.slice(0, 30),
        total: items.length,
        counts: {
          signals: signals.length,
          proposals: proposals.length,
          approvals: pending.length,
        },
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[InboxFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        items: [],
        total: 0,
        counts: { signals: 0, proposals: 0, approvals: 0 },
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * AccountHealthFacade - adapts projection-registry
 * Used by: /account-health (CS dashboard)
 * Returns: entity360, signals, health_score, timeline
 * Routes: /api/v1/workspace/entities → workflow, /v1/insights → intelligence
 */
export class AccountHealthFacade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    const entityId = context.entity_id || context.workspace_id

    try {
      const [entity360Result, signalsResult, timelineResult, goalsResult] = await Promise.allSettled([
        this.spineClient.getEntity360(entityId),
        this.intelligenceClient.getSignals(context.workspace_id, 15),
        this.spineClient.getTimeline(entityId, 20),
        this.spineClient.getGoals(context.workspace_id),
      ])

      const entity360 = entity360Result.status === 'fulfilled' ? entity360Result.value : null
      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []
      const timeline = timelineResult.status === 'fulfilled' ? timelineResult.value : []
      const goals = goalsResult.status === 'fulfilled' ? goalsResult.value : []

      const healthScore = entity360?.health_score
        ?? (signals.filter(s => s.severity === 'high').length === 0 ? 85 : 62)

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        entity360,
        signals: signals.slice(0, 10),
        health_score: healthScore,
        health_status: healthScore >= 80 ? 'healthy' : healthScore >= 60 ? 'at_risk' : 'critical',
        timeline: timeline.slice(0, 10),
        goals: goals.slice(0, 5),
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[AccountHealthFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        entity360: null,
        signals: [],
        health_score: 0,
        health_status: 'unknown',
        timeline: [],
        goals: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * RenewalForecastFacade - adapts projection-registry
 * Used by: /renewal-forecast (renewal planner)
 * Returns: entity360, insights, renewal proposals, approvals pipeline
 * Routes: /api/v1/workspace/entities → workflow, /v1/insights → intelligence,
 *         /v1/proposals?type=renewal → govern, /v1/pending → govern
 */
export class RenewalForecastFacade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()
  private governanceClient = ServiceClientFactory.getGovernanceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    const entityId = context.entity_id || context.workspace_id

    try {
      const [entity360Result, insightsResult, renewalProposalsResult, approvalsResult] = await Promise.allSettled([
        this.spineClient.getEntity360(entityId),
        this.intelligenceClient.getInsights(context.workspace_id, 10),
        this.governanceClient.listProposals(context.tenant_id, 'renewal'),
        this.governanceClient.getPendingApprovals(context.tenant_id),
      ])

      const entity360 = entity360Result.status === 'fulfilled' ? entity360Result.value : null
      const insights = insightsResult.status === 'fulfilled' ? insightsResult.value : []
      const renewalProposals = renewalProposalsResult.status === 'fulfilled' ? renewalProposalsResult.value : []
      const approvals = approvalsResult.status === 'fulfilled' ? approvalsResult.value : []

      // Surface the most relevant renewal from proposals
      const activeRenewal = renewalProposals.find(p => p.status === 'pending_approval') ?? renewalProposals[0] ?? null

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        entity360,
        insights: insights.filter(i => ['business', 'growth'].includes(i.category)).slice(0, 5),
        renewal: activeRenewal,
        renewal_proposals: renewalProposals.slice(0, 5),
        approvals: approvals.slice(0, 5),
        forecast: {
          renewal_risk: entity360?.health_score < 70 ? 'high' : entity360?.health_score < 85 ? 'medium' : 'low',
          confidence: 0.78,
        },
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[RenewalForecastFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        entity_id: entityId,
        timestamp: new Date().toISOString(),
        entity360: null,
        insights: [],
        renewal: null,
        renewal_proposals: [],
        approvals: [],
        forecast: null,
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * MCPConsoleFacade - adapts projection-registry
 * Used by: /mcp-console (developer console)
 * Returns: sources, tools/schema, invocation logs
 * Routes: /v1/knowledge/memories → mcp-connector, /tools → mcp-connector,
 *         /api/v1/cognitive/audit → intelligence
 */
export class MCPConsoleFacade implements IProjectionFacade {
  private mcpClient = ServiceClientFactory.getMCPConnectorClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      const [sourcesResult, schemaResult, logsResult] = await Promise.allSettled([
        this.mcpClient.listSources(context.tenant_id),
        this.mcpClient.getSchema(context.tenant_id),
        this.mcpClient.getLogs(context.tenant_id, { limit: '20' }),
      ])

      const sources = sourcesResult.status === 'fulfilled' ? sourcesResult.value : []
      const schema = schemaResult.status === 'fulfilled' ? schemaResult.value : null
      const logs = logsResult.status === 'fulfilled' ? logsResult.value : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        sources,
        sources_connected: sources.filter(s => s.status === 'connected').length,
        schema,
        tools: schema?.tools ?? [],
        logs: logs.slice(0, 20),
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[MCPConsoleFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        sources: [],
        sources_connected: 0,
        schema: null,
        tools: [],
        logs: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * WorkflowEditorFacade - adapts projection-registry
 * Used by: /workflow-editor (workflow builder)
 * Returns: workflows, templates, available tools (MCP), execution logs
 * Routes: /api/v1/workspace/dashboard → workflow, /tools → mcp-connector,
 *         /v1/memory/kanban-snapshot → intelligence
 */
export class WorkflowEditorFacade implements IProjectionFacade {
  private workflowClient = ServiceClientFactory.getWorkflowRealClient()
  private mcpClient = ServiceClientFactory.getMCPConnectorClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      const [workflowsResult, templatesResult, toolsResult, logsResult] = await Promise.allSettled([
        this.workflowClient.listWorkflows(context.tenant_id),
        this.workflowClient.listTemplates(context.tenant_id),
        this.mcpClient.listTools(context.tenant_id),
        this.workflowClient.getExecutionLogs(context.tenant_id),
      ])

      const workflows = workflowsResult.status === 'fulfilled' ? workflowsResult.value : []
      const templates = templatesResult.status === 'fulfilled' ? templatesResult.value : []
      const tools = toolsResult.status === 'fulfilled' ? toolsResult.value : []
      const logs = logsResult.status === 'fulfilled' ? logsResult.value : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        workflows,
        workflows_active: workflows.filter(w => w.status === 'active').length,
        templates,
        tools,
        logs: logs.slice(0, 20),
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[WorkflowEditorFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        workflows: [],
        workflows_active: 0,
        templates: [],
        tools: [],
        logs: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * ExecutiveDashboardFacade - adapts projection-registry
 * Per Platform Thesis §4: Projection Engine serves different personas
 * Used by: /executive (executive dashboard)
 * Returns: metrics, goals, insights, predictions (strategic view)
 */
export class ExecutiveDashboardFacade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      // Per Thesis §17: Gather strategic metrics and insights
      const [metricsResult, goalsResult, insightsResult] = await Promise.allSettled([
        this.spineClient.getMetrics(context.workspace_id, 'last_90_days'),
        this.spineClient.getGoals(context.workspace_id),
        this.intelligenceClient.getInsights(context.workspace_id, 10),
      ])

      const metrics = metricsResult.status === 'fulfilled' ? metricsResult.value : []
      const goals = goalsResult.status === 'fulfilled' ? goalsResult.value : []
      const insights = insightsResult.status === 'fulfilled' ? insightsResult.value : []

      // Compute predictions based on trends
      const predictions = metrics.length > 0 ? [
        {
          id: 'pred-1',
          metric: 'revenue',
          current: metrics[0]?.total_revenue || 0,
          forecast_30d: (metrics[0]?.total_revenue || 0) * 1.08,
          confidence: 0.82,
        },
        {
          id: 'pred-2',
          metric: 'churn_risk',
          current: metrics[0]?.churn_rate || 0,
          forecast_30d: (metrics[0]?.churn_rate || 0) * 0.95,
          confidence: 0.75,
        },
      ] : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        metrics: metrics.slice(0, 8),
        goals: goals.slice(0, 5),
        insights: insights.filter(i => i.category === 'strategic').slice(0, 5),
        predictions: predictions,
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[v0] ExecutiveDashboardFacade error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        timestamp: new Date().toISOString(),
        metrics: [],
        goals: [],
        insights: [],
        predictions: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * BrainstormWorkbenchFacade - adapts projection-registry
 * Used by: /brainstorm (collaborative canvas)
 * Returns: memory, entity360, insights, tasks — context for open-ended reasoning
 * Routes: /v1/memory → intelligence, /api/v1/workspace/entities → workflow,
 *         /v1/insights → intelligence, /api/v1/workspace/goals → workflow
 */
export class BrainstormWorkbenchFacade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()
  private workspaceClient = ServiceClientFactory.getWorkspaceClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    const entityId = context.entity_id || context.workspace_id

    try {
      const [memoryResult, entitiesResult, insightsResult, tasksResult] = await Promise.allSettled([
        this.spineClient.getMemory(entityId, 30),
        this.spineClient.getEntities(context.workspace_id),
        this.intelligenceClient.getInsights(context.workspace_id, 10),
        this.workspaceClient.getTasks(context.workspace_id, context.user_id, context.role),
      ])

      const memory = memoryResult.status === 'fulfilled' ? memoryResult.value : []
      const entities = entitiesResult.status === 'fulfilled' ? entitiesResult.value : []
      const insights = insightsResult.status === 'fulfilled' ? insightsResult.value : []
      const tasks = tasksResult.status === 'fulfilled' ? tasksResult.value : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        memory: memory.slice(0, 20),
        entities: entities.slice(0, 10),
        insights: insights.slice(0, 8),
        tasks: tasks.filter(t => t.status === 'pending').slice(0, 10),
        // chat history is session-local; seeded empty, populated by TwinInterface
        chat: [],
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[BrainstormWorkbenchFacade] error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        memory: [],
        entities: [],
        insights: [],
        tasks: [],
        chat: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}

/**
 * TwinInterfaceFacade - adapts projection-registry
 * Per Platform Thesis §7: Twin is reasoning layer, not authority
 * Per Platform Thesis §8: Governance is control plane
 * Per Platform Thesis §3: The LOOP - full orchestration
 * Used by: /twin (AI Twin experience - full access)
 * Returns: memory, entity360, context, chat, mcp, adk, workflows, signals, insights, approvals
 */
export class TwinInterfaceFacade implements IProjectionFacade {
  private spineClient = ServiceClientFactory.getSpineClient()
  private intelligenceClient = ServiceClientFactory.getIntelligenceClient()
  private connectorClient = ServiceClientFactory.getConnectorClient()

  async buildProjection(context: ProjectionContext): Promise<any> {
    try {
      // Per Thesis §3: The LOOP - observe all signals and context
      const [memoryResult, entityResult, signalsResult, insightsResult, approvalsResult] = await Promise.allSettled([
        this.spineClient.getMemory(context.workspace_id, 50),
        this.spineClient.getEntity360(context.workspace_id),
        this.intelligenceClient.getSignals(context.workspace_id, 20),
        this.intelligenceClient.getInsights(context.workspace_id, 15),
        this.spineClient.getApprovals(context.workspace_id, 10),
      ])

      const memory = memoryResult.status === 'fulfilled' ? memoryResult.value : []
      const entity = entityResult.status === 'fulfilled' ? entityResult.value : null
      const signals = signalsResult.status === 'fulfilled' ? signalsResult.value : []
      const insights = insightsResult.status === 'fulfilled' ? insightsResult.value : []
      const approvals = approvalsResult.status === 'fulfilled' ? approvalsResult.value : []

      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        // Per Thesis §6: Memory compounds context
        memory: memory.slice(0, 20),
        // Per Thesis §5: Entity360 from Spine
        entities: entity ? [entity] : [],
        // Twin has full context
        context: {
          workspace_id: context.workspace_id,
          user_id: context.user_id,
          role: context.role,
          tier: context.tier,
          permissions: context.permissions,
        },
        // Chat capability
        chat: [],
        // Per Thesis §9: Execution via workflow runtime
        mcp: [],
        workflows: [],
        // Per Thesis §3: All signals in LOOP
        signals: signals,
        insights: insights,
        // Per Thesis §8: Governance gates all execution
        approvals: approvals,
        generated_at: new Date().toISOString(),
      }
    } catch (error) {
      console.error('[v0] TwinInterfaceFacade error:', error)
      return {
        workspace_id: context.workspace_id,
        tenant_id: context.tenant_id,
        user_id: context.user_id,
        timestamp: new Date().toISOString(),
        memory: [],
        entities: [],
        context: null,
        chat: [],
        mcp: [],
        workflows: [],
        signals: [],
        insights: [],
        approvals: [],
        generated_at: new Date().toISOString(),
      }
    }
  }
}
