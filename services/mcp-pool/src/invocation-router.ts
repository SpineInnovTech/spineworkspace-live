/**
 * MCP Pool — Invocation Router.
 *
 * Routes governed capability invocations to internal MCP Workers through
 * Cloudflare service bindings. It never calls a public vendor URL.
 */

import type { Registry } from "./registry";
import type {
  InvocationRequest,
  InvocationResult,
  CapabilityResolution,
  InvocationErrorCode,
} from "./types";
import {
  isConsequentialCapability,
  verifyEffectiveInvocation,
  type EffectiveAuthorizationEnvelope,
} from "./effective-auth";

const DEFAULT_TIMEOUT_MS = 15_000;

function durationSince(start: number): number {
  return Math.round(performance.now() - start);
}

function correlationIdFor(request: InvocationRequest): string {
  return request.context.correlationId || crypto.randomUUID();
}

function governanceErrorCode(message: string): InvocationErrorCode {
  return message.includes("not found in pool") ? "capability_not_found" : "governance_denied";
}

export class InvocationRouter {
  constructor(
    private readonly registry: Registry,
    private readonly timeoutMs = DEFAULT_TIMEOUT_MS
  ) {}

  async invoke(
    request: InvocationRequest,
    bindingResolver: (bindingName: string) => Fetcher | undefined,
    options: { requireGovernedWrites?: boolean; poolApiKey?: string; serviceSecret?: string } = {}
  ): Promise<InvocationResult> {
    const start = performance.now();
    const correlationId = correlationIdFor(request);

    try {
      const resolutionOrError = this.registry.resolveWithGovernance(
        { capability: request.capability, version: request.version },
        request.context
      );

      if ("status" in resolutionOrError && resolutionOrError.status === "error") {
        return {
          status: "error",
          code: governanceErrorCode(resolutionOrError.error),
          error: resolutionOrError.error,
          correlationId,
          durationMs: durationSince(start),
        };
      }

      const effectiveEnvelope = request.context.effectiveAuthorization as
        | EffectiveAuthorizationEnvelope
        | undefined;
      if (effectiveEnvelope) {
        const effectiveDecision = verifyEffectiveInvocation(effectiveEnvelope, request.context);
        if (!effectiveDecision.allowed) {
          return {
            status: "error",
            code: effectiveDecision.code,
            error: effectiveDecision.error,
            correlationId,
            durationMs: durationSince(start),
          };
        }
      } else if (
        options.requireGovernedWrites &&
        isConsequentialCapability(request.capability) &&
        !(
          typeof request.context.executionPlanId === "string" &&
          request.context.executionPlanId.trim().length > 0
        ) &&
        !(
          typeof request.context.workId === "string" &&
          request.context.workId.trim().length > 0
        ) &&
        request.context.tenantId.trim() !== "iw-platform-operator"
      ) {
        return {
          status: "error",
          code: "governance_denied",
          error: "governed_execution_plan_or_effective_authorization_required",
          correlationId,
          durationMs: durationSince(start),
        };
      }

      const resolution = resolutionOrError as CapabilityResolution;
      const targetService = resolution.service.id;
      const target = bindingResolver(resolution.targetBinding);

      if (!target) {
        return {
          status: "error",
          code: "binding_unavailable",
          error: `Service binding "${resolution.targetBinding}" is not available`,
          targetService,
          correlationId,
          durationMs: durationSince(start),
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const downstreamHeaders: Record<string, string> = {
          "Content-Type": "application/json",
          "x-correlation-id": correlationId,
          "x-tenant-id": request.context.tenantId,
          "x-user-id": request.context.userId,
          ...(request.context.workspaceId ? { "x-workspace-id": String(request.context.workspaceId) } : {}),
          ...(options.poolApiKey ? { Authorization: `Bearer ${options.poolApiKey}` } : {}),
          ...(options.serviceSecret ? { "x-service-secret": options.serviceSecret } : {}),
        };
        const response = await target.fetch(
          new Request("http://mcp/invoke", {
            method: "POST",
            headers: downstreamHeaders,
            body: JSON.stringify({
              capability: request.capability,
              version: request.version,
              args: request.args,
              context: {
                ...request.context,
                correlationId,
              },
            }),
            signal: controller.signal,
          })
        );

        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as {
            error?: string | { message?: string };
          };
          const downstreamMessage =
            typeof body.error === "string"
              ? body.error
              : body.error?.message || response.statusText;

          return {
            status: "error",
            code: "downstream_error",
            error: `MCP returned ${response.status}: ${downstreamMessage}`,
            targetService,
            correlationId,
            durationMs: durationSince(start),
          };
        }

        try {
          const data = await response.json();
          return {
            status: "success",
            data,
            targetService,
            correlationId,
            durationMs: durationSince(start),
          };
        } catch {
          return {
            status: "error",
            code: "invalid_downstream_response",
            error: `MCP service "${targetService}" returned invalid JSON`,
            targetService,
            correlationId,
            durationMs: durationSince(start),
          };
        }
      } finally {
        clearTimeout(timeout);
      }
    } catch (error) {
      const timedOut =
        error instanceof DOMException
          ? error.name === "AbortError"
          : error instanceof Error && error.name === "AbortError";

      return {
        status: "error",
        code: timedOut ? "downstream_timeout" : "downstream_error",
        error: timedOut
          ? `Internal MCP invocation exceeded ${this.timeoutMs}ms`
          : error instanceof Error
            ? error.message
            : "Invocation failed",
        targetService: this.registry.resolve({
          capability: request.capability,
          version: request.version,
        })?.service.id,
        correlationId,
        durationMs: durationSince(start),
      };
    }
  }
}
