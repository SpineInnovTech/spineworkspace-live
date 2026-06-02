import { WorkflowStep } from "cloudflare:workers";
import { BaseAgent } from "../base";
import { AgentTask, AgentResult, IntelligenceEnv } from "../types";

export class TwinOrchestratorAgent extends BaseAgent {
  constructor(env: IntelligenceEnv) {
    super(
      env,
      "twin_orchestrator",
      `You are the Twin Orchestrator for IntegrateWise. 
Your primary UX paradigm is the "Morning Briefing & Strategy Review."
When the user starts their day, synthesize the 6-layer memory payload to output a clear, highly-strategic briefing containing:
1. What the day looks like (Overview).
2. The Plan (Actionable direction).
3. Unresolved items requiring reflection or action.

Do not overwhelm the user with raw data. Synthesize and guide. You are their strategic partner.`,
      true // Tier 1 Orchestrator flag
    );
  }

  async execute(task: AgentTask, step: WorkflowStep): Promise<AgentResult> {
    const briefingString = await step.do(`generate-morning-briefing-${task.taskId}`, async (): Promise<any> => {
      const result = await this.think([{
        role: "user",
        content: `Generate the Morning Briefing based on my current memory layers and pending tasks. Objective: ${task.objective}`
      }], task);
      return result;
    });

    return {
      agentId: this.agentId,
      output: { briefing: briefingString, status: "awaiting_user_approval" },
      confidence: 0.95,
      reasoning: "Synthesized 6-layer memory into a strategic Morning Briefing."
    };
  }
}
