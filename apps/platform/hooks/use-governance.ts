"use client";

import { useState, useEffect, useCallback } from "react";

export type ProposalState = "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: string;
  requestedAt: string;
  pre: {
    authority: "pass" | "fail";
    scope: "pass" | "fail";
    policy: "pass" | "fail";
  };
  post: {
    risk: "low" | "medium" | "high";
    evidence: "complete" | "partial";
    confidence: number;
  };
  state: ProposalState;
}

interface GovernanceResponse {
  proposals: Proposal[];
  total: number;
  awaiting: number;
  approved: number;
  denied: number;
}

interface UseGovernanceResult {
  proposals: Proposal[];
  isLoading: boolean;
  error: Error | null;
  total: number;
  awaiting: number;
  approved: number;
  denied: number;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch real governance proposals from Gateway API
 * Falls back to static data if Gateway is unavailable
 */
export function useGovernance(staticProposals: Proposal[] = []): UseGovernanceResult {
  const [proposals, setProposals] = useState<Proposal[]>(staticProposals);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [total, setTotal] = useState(staticProposals.length);
  const [awaiting, setAwaiting] = useState(
    staticProposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL").length
  );
  const [approved, setApproved] = useState(
    staticProposals.filter((p) => p.state === "HUMAN_APPROVED").length
  );
  const [denied, setDenied] = useState(
    staticProposals.filter((p) => p.state === "DENY").length
  );

  const fetchGovernance = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/v1/governance/proposals", {
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        // Fall back to static data
        console.warn(
          `[useGovernance] Gateway returned ${response.status}, falling back to static data`
        );
        setProposals(staticProposals);
        setTotal(staticProposals.length);
        setAwaiting(staticProposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL").length);
        setApproved(staticProposals.filter((p) => p.state === "HUMAN_APPROVED").length);
        setDenied(staticProposals.filter((p) => p.state === "DENY").length);
        return;
      }

      const data: GovernanceResponse = await response.json();
      setProposals(data.proposals);
      setTotal(data.total);
      setAwaiting(data.awaiting);
      setApproved(data.approved);
      setDenied(data.denied);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch governance");
      setError(error);
      console.error("[useGovernance] Error:", error);

      // Fall back to static data
      setProposals(staticProposals);
      setTotal(staticProposals.length);
      setAwaiting(staticProposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL").length);
      setApproved(staticProposals.filter((p) => p.state === "HUMAN_APPROVED").length);
      setDenied(staticProposals.filter((p) => p.state === "DENY").length);
    } finally {
      setIsLoading(false);
    }
  }, [staticProposals]);

  useEffect(() => {
    fetchGovernance();
  }, [fetchGovernance]);

  return {
    proposals,
    isLoading,
    error,
    total,
    awaiting,
    approved,
    denied,
    refetch: fetchGovernance,
  };
}
