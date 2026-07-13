/**
 * Active Context Provider
 *
 * Publishes a structured context event every time the user focuses
 * a view, tile, or entity in the Workbench. The runtime (Continuity Bridge)
 * consumes this to assemble the Continuity Bundle that feeds Twin cognition.
 *
 * The user never types context. Context is inherited from their actions.
 */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/hooks/use-auth";
import { useProjection } from "@/lib/projection";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ActiveWorkContext {
  /** Who is working */
  actor: {
    userId: string;
    userName: string;
    role: string;
    department: string;
    authorityScope: string[];
  };
  /** What they are looking at right now */
  activeFocus: {
    view: string;
    entityId?: string;
    entityType?: string;
    entityName?: string;
    workState?: string;
  };
  /** What is relevant to this focus */
  canonicalState: {
    recentChanges: string[];
    openConditions: string[];
    upcomingEvents: string[];
    openCommitments: string[];
    previousDecisions: string[];
  };
  /** Timestamp of last context change */
  lastUpdated: string;
}

export interface ContextEvent {
  type: "view_focus" | "entity_select" | "work_update" | "decision_log";
  view: string;
  entityId?: string;
  entityType?: string;
  entityName?: string;
  workState?: string;
  meta?: Record<string, unknown>;
}

interface ActiveContextProviderProps {
  children: ReactNode;
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface ActiveContextValue {
  /** The current active work context */
  context: ActiveWorkContext;
  /** Publish a context event when user focuses something */
  publishContext: (event: ContextEvent) => void;
  /** Update canonical state fields */
  updateCanonicalState: (patch: Partial<ActiveWorkContext["canonicalState"]>) => void;
}

const ActiveContext = createContext<ActiveContextValue | null>(null);

export function useActiveContext(): ActiveContextValue {
  const ctx = useContext(ActiveContext);
  if (!ctx) {
    throw new Error("useActiveContext must be used within ActiveContextProvider");
  }
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function ActiveContextProvider({ children }: ActiveContextProviderProps) {
  const { user } = useAuth();
  const projection = useProjection();
  const [activeFocus, setActiveFocus] = useState<ActiveWorkContext["activeFocus"]>({
    view: "dashboard",
  });
  const [canonicalState, setCanonicalState] = useState<ActiveWorkContext["canonicalState"]>({
    recentChanges: [],
    openConditions: [],
    upcomingEvents: [],
    openCommitments: [],
    previousDecisions: [],
  });

  const context: ActiveWorkContext = useMemo(
    () => ({
      actor: {
        userId: user?.id ?? "",
        userName: user?.name ?? "",
        role: projection.user.role ?? "",
        department: projection.user.department ?? "",
        authorityScope: [],
      },
      activeFocus,
      canonicalState,
      lastUpdated: new Date().toISOString(),
    }),
    [user, projection, activeFocus, canonicalState]
  );

  const publishContext = useCallback((event: ContextEvent) => {
    setActiveFocus({
      view: event.view,
      entityId: event.entityId,
      entityType: event.entityType,
      entityName: event.entityName,
      workState: event.workState,
    });
  }, []);

  const updateCanonicalState = useCallback(
    (patch: Partial<ActiveWorkContext["canonicalState"]>) => {
      setCanonicalState((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const value: ActiveContextValue = useMemo(
    () => ({ context, publishContext, updateCanonicalState }),
    [context, publishContext, updateCanonicalState]
  );

  return <ActiveContext.Provider value={value}>{children}</ActiveContext.Provider>;
}
