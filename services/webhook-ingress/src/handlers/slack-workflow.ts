/**
 * Slack Workflow Builder & Interactivity Handler
 *
 * Handles:
 * - POST /webhooks/slack-workflow (Workflow Builder step execution)
 * - POST /webhooks/slack/interactivity (button clicks, emoji reactions)
 * - Tenant resolution from slack_workspace_id
 * - Integration with existing APIs (HITL, triage, etc.)
 */
import { Context } from "hono";
import { resolveEntityTypeAlias } from "@integratewise/types";

export interface SlackWorkflowPayload {
  workflow_step: {
    workflow_step_execute_id: string;
    workflow_id: string;
    step_id: string;
  };
  event: {
    type: "workflow_step_execute";
    workflow_step: {
      inputs: Record<string, { value: string }>;
      outputs?: Array<{ name: string; type: string; label: string }>;
    };
  };
  team: {
    id: string;
    domain: string;
  };
  user: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface SlackInteractivityPayload {
  type: "block_actions" | "message_action" | "shortcut";
  user: {
    id: string;
    name: string;
  };
  team: {
    id: string;
    domain: string;
  };
  actions?: Array<{
    action_id: string;
    value?: string;
    action_ts: string;
  }>;
  message?: {
    ts: string;
    channel: string;
  };
}

/**
 * Map Slack workspace ID to tenant ID
 * TODO: Store mapping in tenant_spine_config.slack_workspace_id or dedicated table
 */
async function resolveTenantFromSlackWorkspace(
  slackWorkspaceId: string,
  env: any
): Promise<string | null> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;

  try {
    // TODO: Query tenant_spine_config or slack_tenant_mapping table
    // For now, return default tenant for demo
    return "default";
  } catch (error) {
    console.warn(`[Slack] Tenant resolution failed for workspace ${slackWorkspaceId}:`, error);
    return null;
  }
}

/**
 * POST /webhooks/slack-workflow
 * Handle Workflow Builder step execution (create task, approval request, sync trigger, etc.)
 */
export async function handleSlackWorkflow(c: Context) {
  try {
    const body = (await c.req.json()) as SlackWorkflowPayload;
    const slackWorkspaceId = body.team.id;
    const tenantId = await resolveTenantFromSlackWorkspace(slackWorkspaceId, c.env);

    if (!tenantId) {
      return c.json(
        {
          error: "Workspace not linked",
          message: "This Slack workspace is not connected to an IntegrateWise tenant",
        },
        400
      );
    }

    const inputs = body.event.workflow_step.inputs;
    const stepId = body.workflow_step.step_id;

    // Route to appropriate action based on step configuration
    switch (stepId) {
      case "create_approval_request": {
        const title = inputs.title?.value || "Slack approval request";
        const description = inputs.description?.value || "";
        const urgency = inputs.urgency?.value || "medium";

        // Create action in HITL queue (reuse existing API)
        const response = await fetch(`${getApiBaseUrl(c.env)}/api/v1/cognitive/hitl/queue`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenantId,
            "x-user-id": body.user.id,
          },
          body: JSON.stringify({
            action_type: "slack_workflow_request",
            title,
            description,
            metadata: {
              slack_user: body.user.name,
              slack_workspace: body.team.domain,
              workflow_id: body.workflow_step.workflow_id,
              urgency,
            },
          }),
        });

        if (response.ok) {
          return c.json({
            outputs: {
              status: { value: "created" },
              action_id: { value: `ACT-${Date.now()}` },
            },
          });
        }
        break;
      }

      case "trigger_sync": {
        const connector = inputs.connector?.value || "salesforce";
        const entityType = resolveEntityTypeAlias(inputs.entity_type?.value || "account");

        // Trigger connector sync (reuse existing API)
        const response = await fetch(
          `${getApiBaseUrl(c.env)}/api/v1/connector/sync/${connector}/${entityType}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-tenant-id": tenantId,
            },
            body: JSON.stringify({
              phase: "needed",
              limit: 100,
              source: "slack_workflow",
            }),
          }
        );

        if (response.ok) {
          const result = (await response.json()) as any;
          return c.json({
            outputs: {
              status: { value: "synced" },
              records_processed: { value: String(result.synced || 0) },
            },
          });
        }
        break;
      }

      default:
        return c.json({ error: "Unknown workflow step", step_id: stepId }, 400);
    }

    return c.json({ error: "Workflow execution failed" }, 500);
  } catch (error: any) {
    console.error("[Slack] Workflow handler error:", error.message);
    return c.json({ error: "Internal server error" }, 500);
  }
}

/**
 * POST /webhooks/slack/interactivity
 * Handle interactive elements (button clicks, emoji reactions)
 */
export async function handleSlackInteractivity(c: Context) {
  try {
    const formData = await c.req.formData();
    const payload = JSON.parse(formData.get("payload") as string) as SlackInteractivityPayload;

    const slackWorkspaceId = payload.team.id;
    const tenantId = await resolveTenantFromSlackWorkspace(slackWorkspaceId, c.env);

    if (!tenantId) {
      return c.json({ error: "Workspace not linked" }, 400);
    }

    if (payload.type === "block_actions" && payload.actions) {
      for (const action of payload.actions) {
        // Handle emoji reactions on triage items (✅ = approve, ❌ = discard)
        if (action.action_id.startsWith("triage_")) {
          const triageId = action.action_id.replace("triage_", "");
          const decision =
            action.value === "approve"
              ? "approved"
              : action.value === "discard"
                ? "discarded"
                : action.value === "defer"
                  ? "deferred"
                  : null;

          if (decision && triageId) {
            // Update triage status (reuse existing API)
            const response = await fetch(
              `${getApiBaseUrl(c.env)}/api/v1/knowledge/triage/${triageId}`,
              {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "x-tenant-id": tenantId,
                  "x-user-id": payload.user.id,
                },
                body: JSON.stringify({
                  action: decision,
                  source: "slack_interaction",
                  user_context: {
                    slack_user_id: payload.user.id,
                    slack_user_name: payload.user.name,
                  },
                }),
              }
            );

            if (response.ok) {
              return c.json({
                response_type: "ephemeral",
                text: `Triage item ${decision}. Thank you!`,
              });
            }
          }
        }

        // Handle approval decisions (✅ = approve, ❌ = deny)
        if (action.action_id.startsWith("approval_")) {
          const actionId = action.action_id.replace("approval_", "");
          const decision = action.value === "approve" ? "approve" : "deny";

          // Submit approval decision (reuse existing API)
          const response = await fetch(`${getApiBaseUrl(c.env)}/api/v1/cognitive/hitl/queue`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-tenant-id": tenantId,
              "x-user-id": payload.user.id,
            },
            body: JSON.stringify({
              action_id: actionId,
              decision,
              reason: `${decision === "approve" ? "Approved" : "Denied"} via Slack by ${payload.user.name}`,
            }),
          });

          if (response.ok) {
            return c.json({
              response_type: "ephemeral",
              text: `Action ${decision}d. Decision recorded in audit trail.`,
            });
          }
        }
      }
    }

    return c.json({ response_type: "ephemeral", text: "Action not recognized" });
  } catch (error: any) {
    console.error("[Slack] Interactivity handler error:", error.message);
    return c.json({ error: "Internal server error" }, 500);
  }
}

/**
 * Verify Slack request signature for security
 */
export async function verifySlackSignature(
  rawBody: string,
  signature: string | null,
  timestamp: string | null,
  signingSecret: string
): Promise<boolean> {
  if (!signature || !timestamp || !signingSecret) return false;

  const ts = parseInt(timestamp);
  const now = Math.floor(Date.now() / 1000);

  // Prevent replay attacks (5 minute window)
  if (Math.abs(now - ts) > 300) return false;

  const sigBaseString = `v0:${timestamp}:${rawBody}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(signingSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature_buffer = await crypto.subtle.sign("HMAC", key, encoder.encode(sigBaseString));
  const computed = `v0=${Array.from(new Uint8Array(signature_buffer), (b) => b.toString(16).padStart(2, "0")).join("")}`;

  return signature === computed;
}

function getApiBaseUrl(env: any): string {
  return env.GATEWAY_URL || env.API_BASE_URL || "https://gateway.integratewise.ai";
}
