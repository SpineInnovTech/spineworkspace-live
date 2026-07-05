/**
 * Execution Orchestrator - Chains capabilities across domains
 * Manages parallel/sequential execution, dependencies, and rollback
 */

import { Capability, ExecutionContext, ExecutionResult } from '../capability-registry/types';
import { CapabilityEngine } from '../capability-engine/engine';

export interface CapabilityStep {
  id: string;
  capability: Capability;
  inputs?: Record<string, unknown>;
  dependsOn?: string[]; // IDs of steps that must complete first
  parallel?: boolean; // Can this run in parallel with others?
  retryOnFailure?: boolean;
  fallback?: CapabilityStep; // Alternative if this fails
}

export interface OrchestrationPlan {
  id: string;
  name: string;
  description: string;
  steps: CapabilityStep[];
  parallelize?: boolean;
}

export interface StepResult {
  stepId: string;
  success: boolean;
  output?: Record<string, unknown>;
  error?: Error;
  duration: number;
  timestamp: Date;
}

export class ExecutionOrchestrator {
  private engine: CapabilityEngine;
  private stepResults: Map<string, StepResult> = new Map();

  constructor(engine: CapabilityEngine) {
    this.engine = engine;
  }

  /**
   * Executes a multi-step capability workflow
   * Example: Sell Deal → Onboard Customer → Create Project → Notify Finance
   */
  async orchestrate(
    plan: OrchestrationPlan,
    context: ExecutionContext
  ): Promise<Map<string, StepResult>> {
    this.stepResults.clear();

    console.log(`[Orchestrator] Starting plan: ${plan.name}`);

    // Build dependency graph
    const graph = this.buildDependencyGraph(plan.steps);

    // Execute steps respecting dependencies
    const parallelGroups = this.identifyParallelGroups(graph);

    for (const group of parallelGroups) {
      await this.executeParallelGroup(group, context);

      // Check for failures
      const failures = Array.from(this.stepResults.values()).filter(r => !r.success);
      if (failures.length > 0 && !this.canContinue(failures, group)) {
        throw new Error(`Orchestration failed at group: ${group.join(', ')}`);
      }
    }

    console.log(`[Orchestrator] Plan complete: ${plan.name}`);
    return this.stepResults;
  }

  /**
   * Builds dependency graph from steps
   */
  private buildDependencyGraph(steps: CapabilityStep[]): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    for (const step of steps) {
      graph.set(step.id, step.dependsOn || []);
    }

    return graph;
  }

  /**
   * Identifies groups of steps that can run in parallel
   */
  private identifyParallelGroups(graph: Map<string, string[]>): string[][] {
    const groups: string[][] = [];
    const visited = new Set<string>();

    for (const [stepId, dependencies] of graph.entries()) {
      if (visited.has(stepId)) continue;

      // Check if all dependencies are satisfied
      const allDependenciesSatisfied = dependencies.every(dep =>
        this.stepResults.has(dep)
      );

      if (allDependenciesSatisfied) {
        // Find other steps with same unsatisfied dependencies
        const sameLevel = Array.from(graph.entries())
          .filter(
            ([id, deps]) =>
              !visited.has(id) &&
              JSON.stringify(deps.sort()) === JSON.stringify(dependencies.sort())
          )
          .map(([id]) => id);

        if (sameLevel.length > 0) {
          groups.push(sameLevel);
          sameLevel.forEach(id => visited.add(id));
        }
      }
    }

    return groups;
  }

  /**
   * Executes a group of steps in parallel
   */
  private async executeParallelGroup(
    stepIds: string[],
    context: ExecutionContext
  ): Promise<void> {
    const promises = stepIds.map(stepId =>
      this.executeStep(stepId, context).catch(err => ({
        stepId,
        error: err,
      }))
    );

    const results = await Promise.allSettled(promises);

    for (const result of results) {
      if (result.status === 'rejected') {
        console.error('[Orchestrator] Step execution rejected:', result.reason);
      }
    }
  }

  /**
   * Executes a single step
   */
  private async executeStep(
    stepId: string,
    context: ExecutionContext
  ): Promise<StepResult> {
    const startTime = Date.now();

    try {
      // Retrieve step definition (would come from context or passed plan)
      const result = await this.engine.execute(
        null as any, // Would be actual capability
        context
      );

      const stepResult: StepResult = {
        stepId,
        success: result.success,
        output: result.output,
        duration: Date.now() - startTime,
        timestamp: new Date(),
      };

      this.stepResults.set(stepId, stepResult);
      return stepResult;
    } catch (error) {
      const stepResult: StepResult = {
        stepId,
        success: false,
        error: error as Error,
        duration: Date.now() - startTime,
        timestamp: new Date(),
      };

      this.stepResults.set(stepId, stepResult);
      throw error;
    }
  }

  /**
   * Determines if orchestration can continue despite failures
   */
  private canContinue(failures: StepResult[], currentGroup: string[]): boolean {
    // If failures are not in current group, continue
    const failedIds = failures.map(f => f.stepId);
    return !currentGroup.some(id => failedIds.includes(id));
  }

  /**
   * Rolls back orchestration on failure
   * Executes reverse dependencies
   */
  async rollback(plan: OrchestrationPlan, context: ExecutionContext): Promise<void> {
    console.log(`[Orchestrator] Rolling back plan: ${plan.name}`);

    // Execute steps in reverse order
    const reversedSteps = [...plan.steps].reverse();

    for (const step of reversedSteps) {
      if (this.stepResults.has(step.id)) {
        const result = this.stepResults.get(step.id);
        if (result?.success) {
          console.log(`[Orchestrator] Reversing step: ${step.id}`);
          // Would execute rollback logic here
        }
      }
    }
  }

  /**
   * Chains two capabilities - output of first becomes input of second
   */
  async chain(
    first: Capability,
    second: Capability,
    context: ExecutionContext
  ): Promise<ExecutionResult> {
    const firstResult = await this.engine.execute(first, context);

    if (!firstResult.success) {
      throw new Error(`First capability failed: ${firstResult.error}`);
    }

    // Use first capability's output as input for second
    const chainContext: ExecutionContext = {
      ...context,
      input: {
        ...context.input,
        ...firstResult.output,
      },
    };

    return this.engine.execute(second, chainContext);
  }

  /**
   * Executes capabilities in sequence
   */
  async sequence(
    capabilities: Capability[],
    context: ExecutionContext
  ): Promise<ExecutionResult[]> {
    const results: ExecutionResult[] = [];

    for (const capability of capabilities) {
      const result = await this.engine.execute(capability, context);
      results.push(result);

      if (!result.success) {
        console.error(`[Orchestrator] Sequence failed at: ${capability.id}`);
        break;
      }

      // Update context with output for next capability
      context.input = {
        ...context.input,
        ...result.output,
      };
    }

    return results;
  }

  /**
   * Executes capabilities in parallel
   */
  async parallel(
    capabilities: Capability[],
    context: ExecutionContext
  ): Promise<ExecutionResult[]> {
    const promises = capabilities.map(capability => this.engine.execute(capability, context));

    const results = await Promise.all(promises);
    return results;
  }

  /**
   * Gets execution plan summary
   */
  getSummary(): {
    totalSteps: number;
    completedSteps: number;
    failedSteps: number;
    totalDuration: number;
  } {
    const results = Array.from(this.stepResults.values());
    const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);

    return {
      totalSteps: this.stepResults.size,
      completedSteps: results.filter(r => r.success).length,
      failedSteps: results.filter(r => !r.success).length,
      totalDuration,
    };
  }
}
