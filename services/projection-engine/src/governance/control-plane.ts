/**
 * Phase 3: Governance Control Plane
 * ==================================
 * 
 * Per Platform Thesis §8: Governance is the control plane
 * Governance gates all execution, manages approvals, enforces policies, and maintains audit trails.
 * 
 * Control Plane Responsibilities:
 *   1. Approval Management - Gate all high-risk actions with approval workflows
 *   2. Policy Enforcement - Ensure compliance with organizational policies
 *   3. Audit Trails - Log all decisions and actions for compliance
 *   4. Permission Management - Role-based access control at scale
 *   5. Data Classification - PII detection and protection
 *   6. Risk Assessment - Evaluate risk level of proposed actions
 *   7. Escalation - Route decisions to appropriate approval chain
 *   8. Promotion - Promote approved actions to execution layer
 * 
 * Key Insight: Governance doesn't execute - it decides and delegates.
 * Approved actions are promoted to the Workflow Runtime (Layer 2).
 * Rejected actions are logged and stakeholders are notified.
 */

import { ProjectionContext } from '../types'

// ============================================================================
// APPROVAL WORKFLOW ENGINE
// ============================================================================

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'escalated'
export type ApprovalLevel = 'auto' | 'manager' | 'director' | 'executive' | 'cto'
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'
export type ActionType =
  | 'execute_workflow'
  | 'publish_data'
  | 'delete_data'
  | 'modify_policy'
  | 'access_pii'
  | 'export_data'
  | 'bulk_operation'

export interface ApprovalRequest {
  id: string
  tenant_id: string
  workspace_id: string
  user_id: string
  action_type: ActionType
  entity_type: string
  entity_id: string
  description: string
  risk_level: RiskLevel
  required_approval_level: ApprovalLevel
  context: Record<string, any>
  created_at: string
  expires_at: string
}

export interface ApprovalDecision {
  id: string
  approval_id: string
  approver_id: string
  approver_role: string
  status: ApprovalStatus
  rationale: string
  decision_at: string
  escalated_to?: ApprovalLevel
}

export interface ApprovalWorkflow {
  id: string
  approval_id: string
  current_level: ApprovalLevel
  required_levels: ApprovalLevel[]
  decisions: ApprovalDecision[]
  status: ApprovalStatus
  completion_percentage: number
}

/**
 * Risk Assessment Engine
 * Evaluates risk level based on action type, data classification, and user context
 */
export class RiskAssessmentEngine {
  /**
   * Assess risk level for proposed action
   */
  static assessRisk(
    action: ActionType,
    context: ProjectionContext,
    dataClassification: string,
  ): RiskLevel {
    let riskScore = 0

    // Action type risk
    const actionRisks: Record<ActionType, number> = {
      execute_workflow: 20,
      publish_data: 30,
      delete_data: 90,
      modify_policy: 70,
      access_pii: 60,
      export_data: 40,
      bulk_operation: 50,
    }
    riskScore += actionRisks[action]

    // Data classification risk
    const classificationRisks: Record<string, number> = {
      public: 0,
      internal: 10,
      confidential: 40,
      pii: 80,
    }
    riskScore += classificationRisks[dataClassification] || 0

    // User role adjustment
    const roleAdjustments: Record<string, number> = {
      admin: -20,
      editor: 10,
      viewer: 50,
      guest: 70,
    }
    riskScore += roleAdjustments[context.role] || 0

    // Tier adjustment
    const tierAdjustments: Record<string, number> = {
      free: 20,
      pro: 10,
      enterprise: 0,
    }
    riskScore += tierAdjustments[context.tier] || 0

    // Determine risk level
    if (riskScore >= 75) return 'critical'
    if (riskScore >= 50) return 'high'
    if (riskScore >= 25) return 'medium'
    return 'low'
  }

  /**
   * Determine required approval level based on risk
   */
  static getRequiredApprovalLevel(riskLevel: RiskLevel): ApprovalLevel {
    const levels: Record<RiskLevel, ApprovalLevel> = {
      low: 'auto',
      medium: 'manager',
      high: 'director',
      critical: 'cto',
    }
    return levels[riskLevel]
  }
}

/**
 * Approval Engine
 * Manages the approval workflow lifecycle
 */
export class ApprovalEngine {
  private static workflows: Map<string, ApprovalWorkflow> = new Map()

  /**
   * Create and start an approval workflow
   */
  static createApprovalWorkflow(request: ApprovalRequest): ApprovalWorkflow {
    const workflow: ApprovalWorkflow = {
      id: `workflow-${request.id}`,
      approval_id: request.id,
      current_level: request.required_approval_level,
      required_levels: this.getApprovalChain(request.required_approval_level),
      decisions: [],
      status: 'pending',
      completion_percentage: 0,
    }

    this.workflows.set(workflow.id, workflow)

    // Per Platform Thesis §8: Log all approval initiations
    console.log('[v0] Approval workflow initiated:', {
      approval_id: request.id,
      action: request.action_type,
      risk_level: request.risk_level,
      required_level: request.required_approval_level,
    })

    return workflow
  }

  /**
   * Get the approval chain (sequence of approvers)
   */
  private static getApprovalChain(level: ApprovalLevel): ApprovalLevel[] {
    const chains: Record<ApprovalLevel, ApprovalLevel[]> = {
      auto: [],
      manager: ['manager'],
      director: ['manager', 'director'],
      executive: ['manager', 'director', 'executive'],
      cto: ['director', 'cto'],
    }
    return chains[level] || []
  }

  /**
   * Submit approval decision
   */
  static submitDecision(workflow: ApprovalWorkflow, decision: ApprovalDecision): void {
    workflow.decisions.push(decision)

    if (decision.status === 'approved') {
      // Check if all required approvals are obtained
      const allApproved = workflow.required_levels.every(level =>
        workflow.decisions.some(d => d.status === 'approved'),
      )

      if (allApproved) {
        workflow.status = 'approved'
        workflow.completion_percentage = 100
        console.log('[v0] Approval granted:', { workflow_id: workflow.id })
      } else {
        workflow.completion_percentage = (workflow.decisions.length / workflow.required_levels.length) * 100
      }
    } else if (decision.status === 'rejected') {
      workflow.status = 'rejected'
      workflow.completion_percentage = 0
      console.log('[v0] Approval rejected:', { workflow_id: workflow.id, reason: decision.rationale })
    } else if (decision.status === 'escalated') {
      workflow.status = 'escalated'
      console.log('[v0] Approval escalated:', { workflow_id: workflow.id, to_level: decision.escalated_to })
    }
  }

  /**
   * Get workflow by ID
   */
  static getWorkflow(workflowId: string): ApprovalWorkflow | undefined {
    return this.workflows.get(workflowId)
  }
}

/**
 * Policy Engine
 * Enforces organizational governance policies
 */
export class PolicyEngine {
  private static policies: Map<string, any> = new Map()

  /**
   * Check if action is allowed by policies
   */
  static canExecute(context: ProjectionContext, action: string): boolean {
    // Free tier cannot export
    if (context.tier === 'free' && action === 'export_data') {
      console.log('[v0] Policy block: Free tier cannot export')
      return false
    }

    // Viewers cannot execute workflows
    if (context.role === 'viewer' && action === 'execute_workflow') {
      console.log('[v0] Policy block: Viewers cannot execute workflows')
      return false
    }

    return true
  }
}
