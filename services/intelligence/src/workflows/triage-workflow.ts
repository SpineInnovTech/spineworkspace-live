import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from "cloudflare:workers";
import { IntelligenceEnv } from "../agents/types";
import { TriageAgent } from "../agents/specialized/triage";

type TriageParams = {
  taskId: string;
  payload: string;
  tenantId: string;
};

function mapClassificationToCategory(classification: any): string {
  if (!classification) return "General";
  const docType = (classification.doc_type || "").toLowerCase();
  const workflowType = (classification.workflow_type || "").toLowerCase();

  if (
    docType.includes("lead") ||
    workflowType.includes("sales") ||
    workflowType.includes("marketing")
  ) {
    return "Sales & Marketing";
  }
  if (docType.includes("document") || docType.includes("policy") || docType.includes("wiki")) {
    return "Operations & Wiki";
  }
  if (
    docType.includes("code") ||
    docType.includes("api") ||
    workflowType.includes("engineering") ||
    workflowType.includes("development")
  ) {
    return "Engineering";
  }

  return classification.doc_type || classification.workflow_type || "General";
}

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

      // Promotion: Write approved knowledge to org_memory via Pipeline (Supabase SSOT + D1 mirror)
      await step.do("promote-to-org-memory", async () => {
        const evaluation = evaluationResult.output.evaluation;
        const category = mapClassificationToCategory(evaluation.classification);
        const id = `om:triage:${taskId}`;
        const now = new Date().toISOString();

        const record = {
          id,
          tenant_id: tenantId,
          topic: evaluation.classification.intent || "triage-approved",
          category,
          content: payload,
          governance_state: "approved",
          confidence: evaluationResult.confidence || 0.8,
          source_session_id: taskId,
          metadata: JSON.stringify({
            source: "triage_workflow",
            classification: evaluation.classification,
            linking: evaluation.linking,
            governance: evaluation.governance,
          }),
          created_at: now,
          updated_at: now,
        };

        if (this.env.PIPELINE) {
          const res = await this.env.PIPELINE.fetch(
            new Request("http://pipeline/v1/memory/write", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ table: "org_memory", operation: "upsert", data: record }),
            })
          );
          if (!res.ok) {
            console.warn("[TriageWorkflow] Pipeline org_memory write failed:", await res.text());
          }
        } else if (this.env.D1) {
          // Fallback: write D1 directly if Pipeline unavailable
          await this.env.D1.prepare(
            `INSERT INTO org_memory (id, tenant_id, topic, category, content, governance_state, confidence, source_session_id, metadata, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, 'approved', ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               content = excluded.content,
               confidence = excluded.confidence,
               governance_state = 'approved',
               updated_at = excluded.updated_at`
          )
            .bind(
              id,
              tenantId,
              record.topic,
              category,
              payload,
              record.confidence,
              taskId,
              record.metadata,
              now,
              now
            )
            .run();
        }
      });

      // Index to AI Search (Vectorize) — makes memory retrievable by Twin via semantic query
      await step.do("index-to-ai-search", async () => {
        const evaluation = evaluationResult.output.evaluation;
        const category = mapClassificationToCategory(evaluation.classification);
        const id = `om:triage:${taskId}`;

        if (this.env.AI_SEARCH) {
          try {
            const aiSearch = this.env.AI_SEARCH.get("integratewise-knowledge");
            if (aiSearch) {
              await aiSearch.items.upload(id, payload, {
                type: "org_memory",
                tenant_id: tenantId,
                category,
                topic: evaluation.classification.intent || "triage-approved",
                governance_state: "approved",
                confidence: evaluationResult.confidence || 0.8,
                source: "triage_workflow",
                task_id: taskId,
              });
              console.log(`[TriageWorkflow] Indexed ${id} to AI Search`);
            }
          } catch (err: any) {
            console.warn("[TriageWorkflow] AI Search indexing failed:", err.message);
            // Non-blocking: memory is still in org_memory, just not yet searchable semantically
          }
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
