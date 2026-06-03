import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from "cloudflare:workers";
import { IntelligenceEnv } from "../agents/types";
import { TriageAgent } from "../agents/specialized/triage";

type TriageParams = {
  taskId: string;
  payload: string;
  tenantId: string;
};

export class TriageWorkflow extends WorkflowEntrypoint<IntelligenceEnv, TriageParams> {
  async run(event: WorkflowEvent<TriageParams>, step: WorkflowStep) {
    const { taskId, payload, tenantId } = event.payload;

    // Step 1: Initialize the Cognitive Triage Agent
    const triageAgent = new TriageAgent(this.env);

    // Step 2: Execute Cognitive Evaluation durably
    const evaluationResult: any = await step.do("execute-triage", async () => {
      const res = await triageAgent.execute(
        {
          taskId,
          objective: payload,
          tenantId,
          userId: "system",
          priority: "high",
          context: {
            tenantId,
            correlationId: taskId,
          },
        },
        step
      );
      return res as any; // Cast to bypass Serializable strictness
    });

    // Step 3: Handle Routing based on Agent's Governance Decision
    if (evaluationResult.output.status === "pending_approval") {
      // Route to Human-In-The-Loop DLQ
      await step.do("route-to-human-approval", async () => {
        if (this.env.OPS_DLQ_QUEUE) {
          await this.env.OPS_DLQ_QUEUE.send({
            type: "triage_approval_required",
            taskId,
            tenantId,
            payload,
            evaluation: evaluationResult.output.evaluation,
            reasoning: evaluationResult.reasoning,
          });
        }
      });
    } else if (evaluationResult.output.status === "approved") {
      // Auto-approved by the Agent. Route straight to Spine write queue
      await step.do("route-to-spine-write", async () => {
        if (this.env.PIPELINE_QUEUE) {
          await this.env.PIPELINE_QUEUE.send({
            type: "triage_approved_write",
            taskId,
            tenantId,
            payload,
            linked_entities: evaluationResult.output.evaluation.linking,
          });
        }
      });
    }

    return {
      success: true,
      status: evaluationResult.output.status,
      governance: evaluationResult.output.evaluation.governance,
    };
  }
}
