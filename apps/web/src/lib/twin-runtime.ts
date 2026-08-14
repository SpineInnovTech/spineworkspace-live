/**
 * Silent Twin Runtime — L1 Workbench partner
 *
 * Implements the OODA Twin contract from the Silent Twin Runtime Spec.
 * - No pop-up / chat window / greeting.
 * - Three capabilities surfaced as buttons: Ask, Assign, Check.
 * - Proposals wait as badge-only signals on the Check button.
 *
 * This file owns the local staging surface for the Twin in the L1 shell.
 * Cloudflare runtime state lives in services/iw-agent-runtime.
 */

import { apiFetch } from "@/lib/api-client";

export type TwinUrgency = "silent" | "badge" | "interrupt";
export type SignalPriority = "p1" | "p2" | "p3" | "p4";
export type TwinAction = "ask" | "assign" | "check";
export type TwinMode = TwinAction;
export type TwinSurface = "twin_panel" | "check_button" | "ask_button" | "assign_button";

export interface EvidenceRef {
  source: string;
  url?: string;
  field: string;
  value: unknown;
}

export interface TwinSignal {
  id: string;
  type: string;
  title: string;
  body?: string;
  confidence: number;
  priority: SignalPriority;
  evidence: EvidenceRef[];
}

export interface TwinStageRequest {
  type: "signal";
  surface: TwinSurface;
  urgency: TwinUrgency;
  badgeSurface?: TwinSurface;
  interrupt: boolean;
  entityType?: string;
  entityId?: string;
  tenantId: string;
  userId: string;
  sessionId: string;
  signal: TwinSignal;
  visibility: {
    minConfidence: number;
    maxDailySignals: number;
    suppressAfterHours: boolean;
  };
  userExperience: {
    mode: "pull" | "push";
    proposalsAvailableOnDemand: boolean;
    badgeOnly: boolean;
    noPopUp: boolean;
    noChatWindow: boolean;
    noGreeting: boolean;
  };
  action: {
    primary: TwinAction;
    secondary?: TwinAction;
    dismiss: boolean;
  };
}

export interface TwinQueryRequest {
  userId: string;
  tenantId: string;
  sessionId: string;
  message: string;
  entityType?: string;
  entityId?: string;
  domain?: string;
}

export interface TwinDelegateRequest {
  userId: string;
  tenantId: string;
  sessionId: string;
  title: string;
  summary: string;
  entityType?: string;
  entityId?: string;
  domain?: string;
  confidence?: number;
}

export interface TwinReviewRequest {
  userId: string;
  tenantId: string;
  sessionId: string;
  proposalId: string;
  approved: boolean;
  feedback?: string;
}

function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`;
}

class TwinRuntime {
  private tenantId = "";
  private userId = "";
  private sessionId = "";

  initialize(tenantId: string, userId: string) {
    this.tenantId = tenantId;
    this.userId = userId;
    this.sessionId = generateId("sess");
  }

  async stage(request: TwinStageRequest): Promise<void> {
    request = {
      ...request,
      tenantId: this.tenantId,
      userId: this.userId,
      sessionId: this.sessionId,
    };
    try {
      await apiFetch("/api/v1/twin/signal", { method: "POST", body: request }, "TwinSignal");
    } catch {
      // Silent fallback — never interrupt the work surface
      persistLocalSignal(request.signal);
    }
  }

  async query(req: TwinQueryRequest): Promise<{ reply: string; model?: string }> {
    return apiFetch<{ reply: string; model?: string }>(
      `/api/v1/cognitive/twin/${encodeURIComponent(req.userId)}/chat`,
      {
        method: "POST",
        body: {
          message: req.message,
          session_id: req.sessionId || this.sessionId,
          entity_type: req.entityType,
          entity_id: req.entityId,
        },
      },
      "TwinQuery"
    );
  }

  async delegate(req: TwinDelegateRequest): Promise<{ proposalId: string }> {
    return apiFetch<{ proposalId: string }>(
      "/api/v1/twin/proposal",
      {
        method: "POST",
        body: {
          ...req,
          session_id: req.sessionId || this.sessionId,
        },
      },
      "TwinDelegate"
    );
  }

  async review(req: TwinReviewRequest): Promise<{ success: boolean }> {
    return apiFetch<{ success: boolean }>(
      `/api/v1/twin/proposal/${req.proposalId}/review`,
      {
        method: "POST",
        body: {
          approved: req.approved,
          feedback: req.feedback,
        },
      },
      "TwinReview"
    );
  }

  getPending(): TwinSignal[] {
    return getLocalSignals();
  }

  getCheckBadgeCount(): number {
    return getLocalSignals().filter((s) => s.priority !== "p4").length;
  }
}

const LOCAL_SIGNALS_KEY = "iw_twin_signals_v1";

export function persistLocalSignal(signal: TwinSignal): void {
  try {
    const raw = sessionStorage.getItem(LOCAL_SIGNALS_KEY);
    const existing: TwinSignal[] = raw ? JSON.parse(raw) : [];
    if (existing.some((s) => s.id === signal.id)) return;
    existing.unshift(signal);
    sessionStorage.setItem(LOCAL_SIGNALS_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch {
    /* ignore */
  }
}

export function getLocalSignals(): TwinSignal[] {
  try {
    const raw = sessionStorage.getItem(LOCAL_SIGNALS_KEY);
    return raw ? (JSON.parse(raw) as TwinSignal[]) : [];
  } catch {
    return [];
  }
}

export function clearLocalSignals(): void {
  try {
    sessionStorage.removeItem(LOCAL_SIGNALS_KEY);
  } catch {
    /* ignore */
  }
}

export const twinRuntime = new TwinRuntime();
