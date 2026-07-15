/**
 * Active Context Provider
 *
 * A Workbench view publishes references to the work in focus. It never builds a
 * prompt or fabricates canonical state; the Continuity Bridge resolves identity,
 * authority, Spine state, memory, and knowledge on the platform side.
 */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  ActiveWorkContext,
  ContextEventType,
  WorkbenchContextEvent,
} from "@integratewise/types";
import { useAuth } from "@/hooks/use-auth";
import { useProjection } from "@/lib/projection";
import { publishActiveContext } from "@/lib/continuity-bridge-client";
import { TWIN_CONTEXT_EVENT, type TwinHandoffContext } from "@/lib/twin-handoff";

export type WorkbenchContextInput = Omit<
  WorkbenchContextEvent,
  | "eventId"
  | "tenantId"
  | "workspaceId"
  | "userId"
  | "department"
  | "role"
  | "occurredAt"
  | "correlationId"
> & {
  eventId?: string;
  occurredAt?: string;
  correlationId?: string;
};

interface ActiveContextProviderProps {
  children: ReactNode;
  /** Keep the observer aligned with the same resolved workspace scope as the shell. */
  department?: string;
  domain?: string;
}

interface ActiveContextValue {
  /** Ephemeral focus only; authoritative work state remains on the platform. */
  context: ActiveWorkContext;
  latestEvent: WorkbenchContextEvent;
  /** Publish a typed work-reference event when a person changes focus or work. */
  publishContext: (event: WorkbenchContextInput) => void;
}

const ActiveContext = createContext<ActiveContextValue | null>(null);

export function useActiveContext(): ActiveContextValue {
  const ctx = useContext(ActiveContext);
  if (!ctx) {
    throw new Error("useActiveContext must be used within ActiveContextProvider");
  }
  return ctx;
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function contextIdFor(event: WorkbenchContextEvent): string {
  if (event.contextId) return event.contextId;
  if (event.entityType && event.entityId) return `${event.entityType}:${event.entityId}`;
  if (event.workId) return `work:${event.workId}`;
  return `view:${event.viewId}`;
}

function activeContextFrom(event: WorkbenchContextEvent): ActiveWorkContext {
  return {
    contextId: contextIdFor(event),
    latestEvent: event,
    route: event.route,
    viewId: event.viewId,
    entity:
      event.entityType && event.entityId
        ? {
            type: event.entityType,
            id: event.entityId,
            name:
              typeof event.metadata?.entityName === "string"
                ? event.metadata.entityName
                : undefined,
          }
        : undefined,
    work: event.workId
      ? {
          id: event.workId,
          state:
            typeof event.metadata?.workState === "string" ? event.metadata.workState : undefined,
        }
      : undefined,
    updatedAt: event.occurredAt,
  };
}

function eventTypeForHandoff(mode: TwinHandoffContext["mode"]): ContextEventType {
  return mode === "assign" ? "capability.considered" : "entity.focused";
}

export function ActiveContextProvider({
  children,
  department,
  domain,
}: ActiveContextProviderProps) {
  const { user } = useAuth();
  const projection = useProjection({ department, domain });

  const identity = useMemo(
    () => ({
      tenantId: projection.tenant.tenantId || undefined,
      // The current shell does not yet expose a durable workspace id. This is a
      // route scope only; the Bridge derives the authoritative workspace server-side.
      workspaceId: domain || department || undefined,
      userId: projection.user.userId || user?.id || undefined,
      department: projection.user.department || department || domain || undefined,
      role: projection.user.role || undefined,
    }),
    [
      department,
      domain,
      projection.tenant.tenantId,
      projection.user.department,
      projection.user.role,
      projection.user.userId,
      user?.id,
    ]
  );

  const [latestEvent, setLatestEvent] = useState<WorkbenchContextEvent>(() => ({
    eventId: createId("ctx"),
    route: typeof window === "undefined" ? "/" : window.location.pathname,
    viewId: "workspace",
    eventType: "view.opened",
    occurredAt: new Date().toISOString(),
  }));

  const context = useMemo(() => activeContextFrom(latestEvent), [latestEvent]);

  const publishContext = useCallback(
    (input: WorkbenchContextInput) => {
      const event: WorkbenchContextEvent = {
        ...input,
        eventId: input.eventId || createId("ctx"),
        tenantId: identity.tenantId,
        workspaceId: identity.workspaceId,
        userId: identity.userId,
        department: identity.department,
        role: identity.role,
        occurredAt: input.occurredAt || new Date().toISOString(),
        correlationId: input.correlationId || createId("corr"),
      };

      setLatestEvent(event);

      // Sending focus is best-effort and deliberately debounced in the client.
      // The product remains usable if the Bridge is temporarily unavailable.
      void publishActiveContext(event);
    },
    [identity]
  );

  // Keep identity references current if profile/projection resolution completes
  // after the shell has already emitted its first baseline event.
  useEffect(() => {
    setLatestEvent((previous) => ({
      ...previous,
      tenantId: identity.tenantId,
      workspaceId: identity.workspaceId,
      userId: identity.userId,
      department: identity.department,
      role: identity.role,
    }));
  }, [identity]);

  // Any routed category can publish focus without importing this React hook.
  useEffect(() => {
    const handleWorkspaceFocus = (nativeEvent: Event) => {
      const event = (nativeEvent as CustomEvent<WorkbenchContextInput>).detail;
      if (!event?.viewId || !event?.route || !event?.eventType) return;
      publishContext(event);
    };

    const handleTwinContext = (nativeEvent: Event) => {
      const handoff = (nativeEvent as CustomEvent<TwinHandoffContext>).detail;
      if (!handoff) return;
      publishContext({
        route: handoff.l1Path || window.location.pathname,
        viewId: handoff.domain || "workspace",
        contextType: handoff.entityType,
        contextId: handoff.entityId,
        entityType: handoff.entityType,
        entityId: handoff.entityId,
        eventType: eventTypeForHandoff(handoff.mode),
        metadata: {
          entityName: handoff.entityName,
          interaction: handoff.mode || "ask",
          source: handoff.source || "workspace",
          explicitAsk: handoff.mode === "ask",
        },
      });
    };

    window.addEventListener("iw:workspace-focus", handleWorkspaceFocus);
    window.addEventListener(TWIN_CONTEXT_EVENT, handleTwinContext);
    document.documentElement.dataset.iwCognitiveCanvas = "active";

    return () => {
      window.removeEventListener("iw:workspace-focus", handleWorkspaceFocus);
      window.removeEventListener(TWIN_CONTEXT_EVENT, handleTwinContext);
      delete document.documentElement.dataset.iwCognitiveCanvas;
    };
  }, [publishContext]);

  const value = useMemo<ActiveContextValue>(
    () => ({ context, latestEvent, publishContext }),
    [context, latestEvent, publishContext]
  );

  return <ActiveContext.Provider value={value}>{children}</ActiveContext.Provider>;
}
