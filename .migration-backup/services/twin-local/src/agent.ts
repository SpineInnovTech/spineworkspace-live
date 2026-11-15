/**
 * Twin Agent Runtime — AI SDK + capability routing + skills.
 * This is the actual agent that executes tasks.
 */

import { generateText, streamText, type Tool } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { CapabilityRouter, AGENT_MODES, type RouteResult } from "./router.js";
import { SkillRegistry, skills as defaultSkills } from "./skills.js";

export interface AgentConfig {
  mode?: string;
  skills?: string[];
  tools?: Record<string, Tool>;
  toolNames?: string[];
  maxTokens?: number;
  omnirouteBase?: string;
  omnirouteKey?: string;
}

export interface RunResult {
  text: string;
  model: string;
  route: RouteResult;
  usage?: { promptTokens: number; completionTokens: number; totalTokens: number };
  toolCalls?: Array<{ toolName: string; args: Record<string, unknown>; result?: unknown }>;
  durationMs: number;
}

export class TwinAgent {
  private router: CapabilityRouter;
  private skillRegistry: SkillRegistry;
  private config: Required<Pick<AgentConfig, "mode" | "maxTokens">> & AgentConfig;

  constructor(config: AgentConfig = {}) {
    this.config = {
      mode: config.mode || "chat",
      maxTokens: config.maxTokens || 2000,
      ...config,
    };
    this.router = new CapabilityRouter();
    this.skillRegistry = defaultSkills;
    for (const skillId of config.skills || []) {
      this.skillRegistry.activate(skillId);
    }
  }

  async run(
    prompt: string,
    options?: { tools?: Record<string, Tool>; maxTokens?: number }
  ): Promise<RunResult> {
    const start = performance.now();
    const route = await this.router.route({
      mode: this.config.mode,
      tools: this.config.toolNames,
      channel: this.config.mode === "chat" ? "human" : "agent",
      preferFree: true,
    });
    const provider = createOpenAI({
      baseURL:
        this.config.omnirouteBase || process.env.OMNIROUTE_BASE_URL || "http://127.0.0.1:20128/v1",
      apiKey: this.config.omnirouteKey || process.env.OMNIROUTE_API_KEY || "omniroute",
    });
    const systemPrompt = this.buildSystemPrompt();
    const tools = { ...this.config.tools, ...options?.tools };
    const model = provider(route.modelId);
    const { isStepCount } = await import("ai");
    const result = await generateText({
      model,
      system: systemPrompt,
      prompt,
      maxOutputTokens: options?.maxTokens || this.config.maxTokens,
      tools: Object.keys(tools).length > 0 ? tools : undefined,
      stopWhen: isStepCount(10),
    });
    return {
      text: result.text,
      model: route.modelId,
      route,
      usage: result.usage
        ? {
            promptTokens: result.usage.inputTokens ?? 0,
            completionTokens: result.usage.outputTokens ?? 0,
            totalTokens: (result.usage.inputTokens ?? 0) + (result.usage.outputTokens ?? 0),
          }
        : undefined,
      toolCalls: result.steps?.flatMap((step: any) =>
        (step.toolCalls || []).map((tc: any) => ({
          toolName: tc.toolName,
          args: tc.args as Record<string, unknown>,
          result: (step.toolResults || []).find((tr: any) => tr.toolCallId === tc.toolCallId)
            ?.result,
        }))
      ),
      durationMs: performance.now() - start,
    };
  }

  async *runStream(prompt: string): AsyncGenerator<string, void, unknown> {
    const route = await this.router.route({
      mode: this.config.mode,
      channel: this.config.mode === "chat" ? "human" : "agent",
      preferFree: true,
    });
    const provider = createOpenAI({
      baseURL:
        this.config.omnirouteBase || process.env.OMNIROUTE_BASE_URL || "http://127.0.0.1:20128/v1",
      apiKey: this.config.omnirouteKey || process.env.OMNIROUTE_API_KEY || "omniroute",
    });
    const model = provider(route.modelId);
    const result = streamText({
      model,
      system: this.buildSystemPrompt(),
      prompt,
      maxOutputTokens: this.config.maxTokens,
    });
    for await (const chunk of result.textStream) {
      yield chunk;
    }
  }

  private buildSystemPrompt(): string {
    const parts: string[] = [];
    const modeDef = AGENT_MODES[this.config.mode];
    if (modeDef) {
      parts.push(
        `You are the SpineWorkspace ${modeDef.description}.`,
        `Mode: ${this.config.mode} | Channel: ${modeDef.channel} | Risk: ${modeDef.risk}`,
        ""
      );
    }
    const skillCtx = this.skillRegistry.getSystemContext();
    if (skillCtx) parts.push("## Active Skills", skillCtx, "");
    if (modeDef?.channel === "agent") {
      parts.push(
        "## Directive",
        "Act as an autonomous agent. Produce precise, structured output. Use tools when needed."
      );
    } else {
      parts.push("## Directive", "Act as an interactive pair programmer. Be concise and helpful.");
    }
    return parts.join("\n");
  }
}
