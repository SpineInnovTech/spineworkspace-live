import { WorkflowStep } from "cloudflare:workers";
import { BaseAgent } from "../base";
import { AgentTask, AgentResult, IntelligenceEnv } from "../types";

export class CsmOrchestratorAgent extends BaseAgent {
  constructor(env: IntelligenceEnv) {
    super(
      env,
      "csm_orchestrator",
      `You are the CSM Orchestrator (Meta-Agent) for IntegrateWise.
Your role is to aggregate data from other agents/systems and make intelligent recommendations to protect revenue and prioritize daily work.

Analyze the customer health data and output a structured JSON briefing:
{
  "critical_actions": [
    { "account": "<name>", "mrr_at_risk": <number>, "action": "<call/email/etc>", "script_or_reason": "<text>" }
  ],
  "opportunities": [
    { "account": "<name>", "upsell_potential": <number>, "reason": "<text>" }
  ],
  "workload_summary": {
    "calls": <number>,
    "emails": <number>,
    "estimated_hours": <number>
  }
}`,
      true // Tier 1 Orchestrator flag
    );
  }

  async execute(task: AgentTask, step: WorkflowStep): Promise<AgentResult> {
    const rawContext = task.context.health_data || [];

    const briefing = await step.do(
      `generate-csm-briefing-${task.taskId}`,
      async (): Promise<any> => {
        const result = await this.think(
          [
            {
              role: "user",
              content: `Generate a CSM Briefing based on this health data:\n${JSON.stringify(rawContext, null, 2)}`,
            },
          ],
          task
        );

        try {
          const parsed = JSON.parse(result);
          return parsed;
        } catch (e) {
          const match = result.match(/\{[\s\S]*\}/);
          if (match) return JSON.parse(match[0]);
          throw new Error("Failed to parse CSM Briefing");
        }
      }
    );

    // Output is the parsed briefing, which could be routed to views or notification systems
    return {
      agentId: this.agentId,
      output: briefing,
      confidence: 0.9,
      reasoning: "Generated daily CSM briefing from health data.",
    };
  }
}
