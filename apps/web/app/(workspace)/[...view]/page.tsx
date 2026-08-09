"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { ActiveContextBundle } from "@integratewise/context-contracts";

import { useDepartment } from "@/components/providers/department-provider";
import {
  DomainViewShell,
  type AuthorizedProjectionPayload,
} from "@/components/projections/domain-view-shell";

export type ProjectionRuntimeResult =
  | {
      status: "ready";
      payload: AuthorizedProjectionPayload;
      activeContext: ActiveContextBundle | null;
    }
  | { status: "forbidden" }
  | { status: "error"; message?: string };

export interface ProjectionRuntimeRequest {
  projectionId: string;
  viewId: string;
  viewPath: string;
  entityType: string;
  activeEntityId: string | null;
}

export interface ProjectionRuntimeClient {
  load(request: ProjectionRuntimeRequest): Promise<ProjectionRuntimeResult>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isComposeProvenance(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.spine_read_at === "string" &&
    typeof value.composed_at === "string" &&
    Array.isArray(value.source_tenants) &&
    value.source_tenants.every((tenantId) => typeof tenantId === "string") &&
    Array.isArray(value.cache_misses) &&
    value.cache_misses.every((cacheMiss) => typeof cacheMiss === "string")
  );
}

function isAuthorizedProjectionPayload(value: unknown): value is AuthorizedProjectionPayload {
  if (!isRecord(value) || !isRecord(value.workbench) || !isRecord(value.metadata)) return false;
  const workbench = value.workbench;
  return (
    typeof workbench.tenant_id === "string" &&
    typeof workbench.workspace_id === "string" &&
    typeof workbench.department === "string" &&
    isRecord(workbench.profile) &&
    isRecord(workbench.entities) &&
    Array.isArray(workbench.relationships) &&
    Array.isArray(workbench.timeline) &&
    Array.isArray(workbench.signals) &&
    Array.isArray(workbench.capabilities) &&
    Array.isArray(workbench.governance) &&
    Array.isArray(workbench.actions) &&
    isRecord(workbench.twinContext) &&
    Array.isArray(workbench.twinContext.recent_proposals) &&
    isRecord(workbench.readiness) &&
    typeof workbench.readiness.overall_state === "string" &&
    isComposeProvenance(workbench.provenance) &&
    isComposeProvenance(value.metadata)
  );
}

function isActiveContextBundle(value: unknown): value is ActiveContextBundle {
  return (
    isRecord(value) &&
    typeof value.contextId === "string" &&
    typeof value.tenantId === "string" &&
    isRecord(value.principal) &&
    isRecord(value.projection) &&
    isRecord(value.selection) &&
    isRecord(value.entityContext) &&
    isRecord(value.evidence) &&
    Array.isArray(value.capabilities) &&
    isRecord(value.policy) &&
    isRecord(value.freshness) &&
    isRecord(value.uncertainty) &&
    isRecord(value.returnState) &&
    typeof value.expiresAt === "string"
  );
}

export function createProjectionRuntimeClient(
  fetcher: typeof fetch = fetch
): ProjectionRuntimeClient {
  return {
    async load(request) {
      const composePath = `/api/v1/projections/compose/${encodeURIComponent(
        request.projectionId
      )}?view=${encodeURIComponent(request.viewPath)}`;

      let composeResponse: Response;
      try {
        composeResponse = await fetcher(composePath, { credentials: "same-origin" });
      } catch {
        return { status: "error", message: "The Gateway could not be reached." };
      }
      if (composeResponse.status === 401 || composeResponse.status === 403) {
        return { status: "forbidden" };
      }
      if (!composeResponse.ok) {
        return {
          status: "error",
          message: "The Gateway could not compose this projection.",
        };
      }

      const composeBody: unknown = await composeResponse.json().catch(() => null);
      if (!isAuthorizedProjectionPayload(composeBody)) {
        return {
          status: "error",
          message: "The Gateway returned an invalid projection envelope.",
        };
      }

      let activeContext: ActiveContextBundle | null = null;
      if (request.activeEntityId) {
        try {
          const contextResponse = await fetcher("/api/v1/context:fetch", {
            method: "POST",
            credentials: "same-origin",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              projection: {
                projectionId: request.projectionId,
                viewId: request.viewId,
              },
              selection: {
                entityId: request.activeEntityId,
                entityType: request.entityType,
              },
              requestedScopes: ["entity", "evidence", "capabilities"],
              relationshipDepth: 1,
              returnState: {
                route: `/${request.viewPath}`,
                projectionId: request.projectionId,
                selectionId: request.activeEntityId,
              },
            }),
          });
          if (contextResponse.ok) {
            const contextBody: unknown = await contextResponse.json().catch(() => null);
            if (isActiveContextBundle(contextBody)) activeContext = contextBody;
          }
        } catch {
          activeContext = null;
        }
      }

      return { status: "ready", payload: composeBody, activeContext };
    },
  };
}

const projectionRuntimeClient = createProjectionRuntimeClient();

function ViewNotAvailable() {
  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">View Not Available</h1>
      <p className="text-muted-foreground">
        This route is not present in the server-resolved projection profile.
      </p>
    </div>
  );
}

export function WorkViewRuntime({
  runtimeClient = projectionRuntimeClient,
}: {
  runtimeClient?: ProjectionRuntimeClient;
}) {
  const params = useParams();
  const viewSegments = params.view as string[];
  const { profile, isDepartmentResolved } = useDepartment();
  const viewPath = viewSegments.join("/");
  const view = profile?.selectedView;
  const [runtime, setRuntime] = useState<ProjectionRuntimeResult | null>(null);

  const validProfile = Boolean(
    isDepartmentResolved &&
    profile &&
    profile.status === "configured" &&
    profile.projectionId &&
    view &&
    view.path === viewPath
  );

  useEffect(() => {
    let current = true;
    setRuntime(null);
    if (!validProfile || !profile?.projectionId || !view) {
      return () => {
        current = false;
      };
    }

    void runtimeClient
      .load({
        projectionId: profile.projectionId,
        viewId: view.id,
        viewPath,
        entityType: view.entity,
        activeEntityId: profile.dimensions.activeEntityId,
      })
      .then((result) => {
        if (current) setRuntime(result);
      })
      .catch(() => {
        if (current) setRuntime({ status: "error", message: "The Gateway request failed." });
      });

    return () => {
      current = false;
    };
  }, [profile, runtimeClient, validProfile, view, viewPath]);

  if (!validProfile || !profile || !view) return <ViewNotAvailable />;

  if (!runtime) {
    return (
      <DomainViewShell
        status="loading"
        requestedViewPath={viewPath}
        view={view}
        authorizedPayload={null}
        activeContext={null}
      />
    );
  }

  if (runtime.status === "forbidden") {
    return (
      <DomainViewShell
        status="forbidden"
        requestedViewPath={viewPath}
        view={view}
        authorizedPayload={null}
        activeContext={null}
      />
    );
  }

  if (runtime.status === "error") {
    return (
      <DomainViewShell
        status="error"
        requestedViewPath={viewPath}
        view={view}
        authorizedPayload={null}
        activeContext={null}
        errorMessage={runtime.message}
      />
    );
  }

  return (
    <DomainViewShell
      status="ready"
      requestedViewPath={viewPath}
      view={view}
      authorizedPayload={runtime.payload}
      activeContext={runtime.activeContext}
    />
  );
}

export default function WorkViewPage() {
  return <WorkViewRuntime />;
}
