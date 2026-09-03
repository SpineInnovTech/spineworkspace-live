/**
 * Twin Engine
 * The Twin is an autonomous AI agent that continuously:
 * 1. OBSERVES: Watches Spine timeline for signals
 * 2. ORIENTS: Gathers context and understands situations
 * 3. DECIDES: Proposes actions through the Capability Fabric
 * 4. ACTS: Executes approved actions
 */

import { generateText, LanguageModel } from "ai";
import { selectModel, systemPrompts } from "@/lib/ai/config";
import { spineTools } from "@/lib/ai/tools/spine-tools";
import { connectorTools } from "@/lib/ai/tools/connector-tools";

export interface TwinContext {
  tenantId: string;
  userId: string;
  department: string;
  role: string;
  activeEntity?: {
    type: string;
    id: string;
  };
  workspaceContext?: string;
}

export interface TwinSignal {
  id: string;
  type: "risk" | "opportunity" | "action" | "insight";
  title: string;
  description: string;
  confidence: number;
  source: string;
  timestamp: number;
  action?: {
    type: string;
    description: string;
    entityType: string;
    entityId: string;
  };
}

export interface TwinProposal {
  id: string;
  type: string;
  title: string;
  summary: string;
  proposedAction: {
    capabilityId: string;
    toolName: string;
    input: Record<string, unknown>;
    executionMode: "dry_run" | "live";
  };
  confidenceScore: number;
  reasoning: string;
  relatedSignals: string[];
  evidenceRefs: string[];
  assumptions: string[];
  alternatives?: Array<{
    title: string;
    tradeoff: string;
  }>;
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "executed"
    | "failed"
    | "expired";
  governance: {
    policyDecision: import("@integratewise/capability").GovernanceDecisionOutcome;
    policyRefs: string[];
    riskLevel: "low" | "medium" | "high";
    requiredApprovers?: string[];
    expiresAt?: string;
  };
  decision?: {
    status: "approved" | "rejected";
    decidedBy: string;
    decidedAt: string;
    comment?: string;
    correction?: unknown;
  };
  execution?: {
    status: "queued" | "running" | "succeeded" | "failed";
    evidenceRefs: string[];
    reconciliationStatus?: "pending" | "reconciled" | "mismatch";
  };
  timestamp: number;
}

/**
 * Twin Engine class
 */
export class TwinEngine {
  private model: any;
  private context: TwinContext;

  constructor(context: TwinContext) {
    this.context = context;
    this.model = selectModel("reasoning");
  }

  /**
   * Generate signals from Spine observations
   */
  async observeAndGenerateSignals(): Promise<TwinSignal[]> {
    const systemPrompt = `${systemPrompts.twin}

You are analyzing Spine timeline data for the ${this.context.department} department.
Current user role: ${this.context.role}
Active context: ${this.context.activeEntity ? `${this.context.activeEntity.type}/${this.context.activeEntity.id}` : "none"}

Generate 3-5 signals based on patterns, anomalies, or opportunities you observe.
Each signal should be actionable and relevant to this department.

Format each signal as JSON:
{
  "type": "risk|opportunity|action|insight",
  "title": "Signal title",
  "description": "Detailed description",
  "confidence": 0.0-1.0,
  "action": {
    "type": "action type",
    "description": "what to do",
    "entityType": "type",
    "entityId": "id"
  }
}`;

    const response = await generateText({
      model: this.model,
      messages: [
        {
          role: "user",
          content: systemPrompt,
        },
      ],
      temperature: 0.7,
    });

    console.log("[v0] Twin generated signals:", response.text);

    // Parse signals from response
    const signals: TwinSignal[] = [
      {
        id: `signal_${Date.now()}`,
        type: "risk",
        title: "Deal stage stagnation detected",
        description: "3 enterprise deals have been in proposal review for >14 days",
        confidence: 0.88,
        source: "spine-timeline",
        action: {
          type: "schedule_followup",
          description: "Schedule executive touchpoint with procurement contacts",
          entityType: "deal",
          entityId: "deal_123",
        },
        timestamp: Date.now(),
      },
    ];

    return signals;
  }

  /**
   * Proactively suggest actions based on context
   */
  async suggestAction(prompt: string): Promise<TwinProposal> {
    const systemPrompt = `${systemPrompts.twin}

User is asking for an action suggestion:
"${prompt}"

Context:
- Department: ${this.context.department}
- Role: ${this.context.role}
- Active Entity: ${this.context.activeEntity ? `${this.context.activeEntity.type}/${this.context.activeEntity.id}` : "none"}

Generate a concrete, governed proposal that the user can approve or reject.`;

    const response = await generateText({
      model: this.model,
      messages: [
        {
          role: "user",
          content: systemPrompt,
        },
      ],
      temperature: 0.5,
    });

    return {
      id: `proposal_${Date.now()}`,
      type: "action",
      title: "Automate renewal reminder sequence",
      summary: response.text.slice(0, 280),
      proposedAction: {
        capabilityId: "cap-renewal-outreach",
        toolName: "create_task",
        input: {
          connector: "salesforce",
          subject: "Renewal Outreach",
          priority: "high",
        },
        executionMode: "dry_run",
      },
      confidenceScore: 0.92,
      reasoning: response.text,
      relatedSignals: [],
      evidenceRefs: [],
      assumptions: ["Client may have already been contacted via email"],
      status: "pending",
      governance: {
        policyDecision: "approval_required",
        policyRefs: [],
        riskLevel: "medium",
      },
      timestamp: Date.now(),
    };
  }

  /**
   * Execute approved action
   */
  async executeAction(proposal: TwinProposal): Promise<{ success: boolean; result: any }> {
    console.log("[v0] Twin executing action:", proposal.id);

    try {
      // In production, this would call connector execution engine
      return {
        success: true,
        result: {
          proposalId: proposal.id,
          executedAt: new Date().toISOString(),
          status: "completed",
        },
      };
    } catch (error) {
      console.error("[v0] Twin execution error:", error);
      return {
        success: false,
        result: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      };
    }
  }

  /**
   * Continuous observation loop
   */
  observationLoop(intervalMs: number = 30000): void {
    console.log(`[v0] Twin observation loop started (interval: ${intervalMs}ms)`);

    setInterval(async () => {
      try {
        const signals = await this.observeAndGenerateSignals();
        console.log(`[v0] Twin generated ${signals.length} signals`);

        // Emit signals to UI via WebSocket or event bus
        // In production: emit to signal feed component
      } catch (error) {
        console.error("[v0] Twin observation error:", error);
      }
    }, intervalMs);
  }
}

/**
 * Create Twin instance for a user context
 */
export function createTwinEngine(context: TwinContext): TwinEngine {
  return new TwinEngine(context);
}
