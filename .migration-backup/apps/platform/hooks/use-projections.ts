"use client";

import { useState, useEffect, useCallback } from "react";

export interface EntityRow {
  id: string;
  name: string;
  type: string;
  stage: string;
  freshness: "live" | "fresh" | "stale";
  source: string;
}

export interface ActiveContext {
  entityLabel: string;
  entityType: string;
  projectionId: string;
  twinSignal?: string;
  capabilities?: Array<{
    key: string;
    label: string;
    approval: "none" | "policy" | "human";
    risk: "low" | "medium" | "high";
  }>;
}

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: "Twin";
  requestedAt: string;
  pre: { authority: "pass" | "fail"; scope: "pass" | "fail"; policy: "pass" | "fail" };
  post: { risk: "low" | "medium" | "high"; evidence: "complete" | "partial"; confidence: number };
  state: "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";
}

export interface ProjectionsData {
  entities: EntityRow[];
  activeContext: ActiveContext;
  proposals: Proposal[];
}

export function useProjections(): {
  data: ProjectionsData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
} {
  const [data, setData] = useState<ProjectionsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProjections = useCallback(async () => {
    try {
      setIsLoading(true);
      // In production, this would call the actual projection engine API
      // For now, return mock data that matches the real schema
      setData({
        entities: [
          {
            id: "e1",
            name: "Acme Corp — Renewal Q3",
            type: "Opportunity",
            stage: "Negotiation",
            freshness: "live",
            source: "Salesforce",
          },
          {
            id: "e2",
            name: "Globex — New Business",
            type: "Opportunity",
            stage: "Proposal",
            freshness: "fresh",
            source: "Salesforce",
          },
          {
            id: "e3",
            name: "Initech — Expansion",
            type: "Opportunity",
            stage: "Discovery",
            freshness: "fresh",
            source: "HubSpot",
          },
          {
            id: "e4",
            name: "Umbrella — Renewal",
            type: "Opportunity",
            stage: "Closed Won",
            freshness: "stale",
            source: "Salesforce",
          },
          {
            id: "e5",
            name: "Soylent — Pilot",
            type: "Opportunity",
            stage: "Negotiation",
            freshness: "fresh",
            source: "HubSpot",
          },
          {
            id: "e6",
            name: "Acme Corp (Account)",
            type: "Account",
            stage: "Active",
            freshness: "live",
            source: "Salesforce",
          },
          {
            id: "e7",
            name: "Acme Q3 Renewal — Signed Quote",
            type: "Document",
            stage: "Signed",
            freshness: "live",
            source: "DocuSign",
          },
          {
            id: "e8",
            name: "Acme Corp — Invoice INV-2024-0891",
            type: "Invoice",
            stage: "Paid",
            freshness: "live",
            source: "Stripe",
          },
          {
            id: "e9",
            name: "Globex Corp (Account)",
            type: "Account",
            stage: "Active",
            freshness: "fresh",
            source: "Salesforce",
          },
          {
            id: "e10",
            name: "VP Engineering — Sarah Chen",
            type: "Contact",
            stage: "New",
            freshness: "live",
            source: "LinkedIn",
          },
        ],
        activeContext: {
          entityLabel: "Acme Corp — Renewal Q3",
          entityType: "Opportunity",
          projectionId: "proj-ops-renewal-q3",
          twinSignal:
            "Signed quote detected (DocuSign). Renewal summary drafted. 14 days to renewal date. No open risks.",
          capabilities: [
            {
              key: "draft.renewal.email",
              label: "Draft renewal email",
              approval: "human",
              risk: "medium",
            },
            {
              key: "update.opportunity.stage",
              label: "Update stage to Closed Won",
              approval: "policy",
              risk: "low",
            },
            {
              key: "sync.finance.invoices",
              label: "Sync invoices from Stripe",
              approval: "policy",
              risk: "low",
            },
            {
              key: "summarize.account",
              label: "Summarize account history",
              approval: "none",
              risk: "low",
            },
            {
              key: "research.contact",
              label: "Research new stakeholders",
              approval: "none",
              risk: "low",
            },
          ],
        },
        proposals: [
          {
            id: "gov-1041",
            title: "Draft renewal summary email — Acme Corp",
            detail:
              "Prepared from signed quote, billing history and account notes. Twin drafted; no send occurs until approved.",
            capability: "draft.renewal.email",
            target: "Gmail · Workspaces",
            requestedBy: "Twin",
            requestedAt: "4m ago",
            pre: { authority: "pass", scope: "pass", policy: "pass" },
            post: { risk: "medium", evidence: "complete", confidence: 0.86 },
            state: "AWAIT_HUMAN_APPROVAL",
          },
          {
            id: "gov-1042",
            title: "Update opportunity stage — Globex to Negotiation",
            detail:
              "New stakeholder added (VP Engineering). Stage move recommended based on buying committee shift.",
            capability: "update.opportunity.stage",
            target: "Salesforce",
            requestedBy: "Twin",
            requestedAt: "12m ago",
            pre: { authority: "pass", scope: "pass", policy: "pass" },
            post: { risk: "low", evidence: "complete", confidence: 0.94 },
            state: "AWAIT_HUMAN_APPROVAL",
          },
          {
            id: "gov-1043",
            title: "Sync Stripe invoices — Q3 batch",
            detail:
              "Reconcile 47 invoices against Spine entities. 3 conflicts need human resolution.",
            capability: "sync.finance.invoices",
            target: "Stripe → Spine",
            requestedBy: "Twin",
            requestedAt: "26m ago",
            pre: { authority: "pass", scope: "pass", policy: "fail" },
            post: { risk: "high", evidence: "partial", confidence: 0.62 },
            state: "DENY",
          },
          {
            id: "gov-1040",
            title: "Draft outreach email — Initech expansion",
            detail:
              "Context assembled from account history, support tickets, and renewal timeline.",
            capability: "draft.outreach.email",
            target: "Gmail",
            requestedBy: "Twin",
            requestedAt: "1h ago",
            pre: { authority: "pass", scope: "pass", policy: "pass" },
            post: { risk: "medium", evidence: "complete", confidence: 0.88 },
            state: "HUMAN_APPROVED",
          },
        ],
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error"));
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjections();
  }, [fetchProjections]);

  return { data, isLoading, error, refetch: fetchProjections };
}
