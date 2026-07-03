/**
 * HITL Orchestrator — Human-In-The-Loop coordination
 * 
 * Flow: Human Request → AI Proposes → Human Approves → Execution
 * 
 * This service orchestrates the complete HITL lifecycle:
 * 1. Capture human intent from UI/API
 * 2. Send to Intelligence for AI proposal generation
 * 3. Return proposal to human for review
 * 4. Wait for human approval/rejection
 * 5. Execute approved action
 * 6. Capture results + feedback for learning
 */

import { nanoid } from 'nanoid';
import type { Context } from 'hono';

export interface HITLRequest {
  id: string;
  tenantId: string;
  userId: string;
  intent: string;
  context: Record<string, any>;
  metadata: {
    source: 'ui' | 'api' | 'webhook' | 'signal';
    timestamp: number;
    requestId: string;
  };
}

export interface AIProposal {
  id: string;
  hitlRequestId: string;
  reasoning: string;
  proposedAction: {
    type: string;
    parameters: Record<string, any>;
    expectedOutcome: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
  };
  alternatives?: Array<{
    action: string;
    rationale: string;
  }>;
  confidenceScore: number;
  generatedAt: number;
}

export interface HumanApproval {
  id: string;
  proposalId: string;
  userId: string;
  approved: boolean;
  feedback?: string;
  modifications?: Partial<AIProposal['proposedAction']>;
  approvedAt: number;
}

export interface ExecutionResult {
  id: string;
  approvalId: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  output?: Record<string, any>;
  error?: string;
  executedAt?: number;
}

export class HITLOrchestrator {
  private env: any;
  private db: any;

  constructor(env: any, db: any) {
    this.env = env;
    this.db = db;
  }

  /**
   * Step 1: Capture human intent
   */
  async captureIntent(c: Context, intent: string): Promise<HITLRequest> {
    const tenantId = c.get('x-tenant-id');
    const userId = c.get('user-id');
    const requestId = c.get('x-request-id');

    const request: HITLRequest = {
      id: nanoid(),
      tenantId,
      userId,
      intent,
      context: {
        workspace: c.get('workspace'),
        department: c.get('department'),
        entity: c.get('entity'),
      },
      metadata: {
        source: c.req.header('x-intent-source') as any || 'api',
        timestamp: Date.now(),
        requestId,
      },
    };

    // Store in DB for audit trail
    await this.db.insertHITLRequest(request);

    return request;
  }

  /**
   * Step 2: Send to Intelligence for AI proposal
   */
  async generateProposal(request: HITLRequest): Promise<AIProposal> {
    const intelligence = this.env.INTELLIGENCE;

    // Call Intelligence service via queue/RPC
    const response = await intelligence.fetch(
      new Request('https://intelligence.internal/propose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': request.tenantId,
          'x-request-id': request.metadata.requestId,
        },
        body: JSON.stringify({
          hitlRequestId: request.id,
          intent: request.intent,
          context: request.context,
        }),
      })
    );

    const proposal = (await response.json()) as AIProposal;
    proposal.hitlRequestId = request.id;

    // Store proposal
    await this.db.insertProposal(proposal);

    return proposal;
  }

  /**
   * Step 3: Wait for human approval
   */
  async waitForApproval(
    proposalId: string,
    timeoutMs: number = 300000 // 5 minutes default
  ): Promise<HumanApproval | null> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const approval = await this.db.getApprovalForProposal(proposalId);

      if (approval) {
        return approval;
      }

      // Poll every 1 second
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Timeout - no approval received
    return null;
  }

  /**
   * Step 4: Handle human approval submission
   */
  async submitApproval(
    proposalId: string,
    userId: string,
    approved: boolean,
    feedback?: string,
    modifications?: Partial<any>
  ): Promise<HumanApproval> {
    const approval: HumanApproval = {
      id: nanoid(),
      proposalId,
      userId,
      approved,
      feedback,
      modifications,
      approvedAt: Date.now(),
    };

    await this.db.insertApproval(approval);

    return approval;
  }

  /**
   * Step 5: Execute approved action
   */
  async executeApprovedAction(approval: HumanApproval): Promise<ExecutionResult> {
    const proposal = await this.db.getProposal(approval.proposalId);

    if (!proposal) {
      throw new Error(`Proposal ${approval.proposalId} not found`);
    }

    if (!approval.approved) {
      return {
        id: nanoid(),
        approvalId: approval.id,
        status: 'failed',
        error: 'Proposal was rejected',
      };
    }

    const executionResult: ExecutionResult = {
      id: nanoid(),
      approvalId: approval.id,
      status: 'pending',
    };

    // Store execution record
    await this.db.insertExecution(executionResult);

    try {
      // Update status to running
      executionResult.status = 'running';
      await this.db.updateExecution(executionResult.id, { status: 'running' });

      // Execute the proposed action
      const action = approval.modifications || proposal.proposedAction;
      const output = await this.executeAction(action);

      // Update execution with results
      executionResult.status = 'success';
      executionResult.output = output;
      executionResult.executedAt = Date.now();
      await this.db.updateExecution(executionResult.id, executionResult);

    } catch (error) {
      // Handle execution error
      executionResult.status = 'failed';
      executionResult.error = String(error);
      executionResult.executedAt = Date.now();
      await this.db.updateExecution(executionResult.id, executionResult);
    }

    return executionResult;
  }

  /**
   * Execute the actual action (route to appropriate service)
   */
  private async executeAction(action: any): Promise<Record<string, any>> {
    const { type, parameters } = action;

    // Route to appropriate service based on action type
    switch (type) {
      case 'send_email':
        return this.executeEmailAction(parameters);
      case 'create_task':
        return this.executeTaskAction(parameters);
      case 'update_record':
        return this.executeUpdateAction(parameters);
      case 'trigger_workflow':
        return this.executeTriggerAction(parameters);
      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  }

  private async executeEmailAction(params: any) {
    // Call email service
    return { emailId: nanoid(), sent: true };
  }

  private async executeTaskAction(params: any) {
    // Call task service
    return { taskId: nanoid(), created: true };
  }

  private async executeUpdateAction(params: any) {
    // Call update service
    return { recordId: params.id, updated: true };
  }

  private async executeTriggerAction(params: any) {
    // Call workflow service
    return { workflowId: params.workflowId, triggered: true };
  }

  /**
   * Get complete HITL flow state
   */
  async getFlowState(requestId: string) {
    const request = await this.db.getHITLRequest(requestId);
    const proposal = await this.db.getProposalForRequest(requestId);
    const approval = proposal ? await this.db.getApprovalForProposal(proposal.id) : null;
    const execution = approval ? await this.db.getExecutionForApproval(approval.id) : null;

    return {
      request,
      proposal,
      approval,
      execution,
      stage: this.getStage(request, proposal, approval, execution),
    };
  }

  private getStage(request: any, proposal: any, approval: any, execution: any): string {
    if (!request) return 'invalid';
    if (!proposal) return 'generating-proposal';
    if (!approval) return 'waiting-approval';
    if (!approval.approved) return 'rejected';
    if (!execution) return 'pending-execution';
    if (execution.status === 'running') return 'executing';
    if (execution.status === 'success') return 'completed';
    return 'failed';
  }
}

/**
 * HTTP routes for HITL orchestrator
 */
export function createHITLRoutes() {
  return {
    /**
     * POST /hitl/request
     * Capture human intent
     */
    'POST /hitl/request': async (c: Context, orchestrator: HITLOrchestrator) => {
      const { intent } = await c.req.json();
      const request = await orchestrator.captureIntent(c, intent);

      // Generate proposal asynchronously
      orchestrator.generateProposal(request).catch((err) => {
        console.error('[HITL] Proposal generation failed:', err);
      });

      return c.json({
        requestId: request.id,
        status: 'intent-captured',
        message: 'AI is generating proposal...',
      });
    },

    /**
     * GET /hitl/request/:id/state
     * Get current flow state
     */
    'GET /hitl/request/:id/state': async (c: Context, orchestrator: HITLOrchestrator) => {
      const state = await orchestrator.getFlowState(c.req.param('id'));
      return c.json(state);
    },

    /**
     * POST /hitl/approval/:proposalId
     * Submit human approval/rejection
     */
    'POST /hitl/approval/:proposalId': async (c: Context, orchestrator: HITLOrchestrator) => {
      const { approved, feedback, modifications } = await c.req.json();
      const userId = c.get('user-id');

      const approval = await orchestrator.submitApproval(
        c.req.param('proposalId'),
        userId,
        approved,
        feedback,
        modifications
      );

      if (approved) {
        // Execute asynchronously
        orchestrator.executeApprovedAction(approval).catch((err) => {
          console.error('[HITL] Execution failed:', err);
        });
      }

      return c.json({
        approvalId: approval.id,
        status: approved ? 'approved-executing' : 'rejected',
        message: approved ? 'Action is executing...' : 'Action was rejected',
      });
    },
  };
}
