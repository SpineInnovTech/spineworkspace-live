"use client";

import { useState, useCallback } from "react";

export function useL2(_context?: any, _options?: any) {
  return { data: null, isLoading: false, loading: false, error: null, refetch: async () => {} };
}

export function useL2Insights(_context?: any, _options?: any) {
  return {
    data: [] as any[],
    insights: [] as any[],
    isLoading: false,
    loading: false,
    error: null,
    refetch: async () => {},
  };
}

export function useL2Recommendations(_context?: any, _options?: any) {
  return {
    data: [] as any[],
    recommendations: [] as any[],
    isLoading: false,
    loading: false,
    error: null,
    refetch: async () => {},
  };
}

export function useL2Decisions(_context?: any, _options?: any) {
  return {
    data: [] as any[],
    decisions: [] as any[],
    isLoading: false,
    loading: false,
    error: null,
    refetch: async () => {},
  };
}

export function useL2Decide(_context?: any) {
  return {
    decide: async (_payload: any) => {},
    mutateAsync: async (_payload: any) => {},
    mutate: async (_payload: any) => {},
    isPending: false,
    loading: false,
  };
}

export function useL2DismissInsight(_context?: any) {
  const [isPending, setIsPending] = useState(false);

  const dismissInsight = useCallback(async (_id?: string) => {
    setIsPending(true);
    try {
      // Simulate dismissal
    } finally {
      setIsPending(false);
    }
  }, []);

  return {
    dismissInsight,
    dismissing: isPending,
    isPending,
    mutate: async (_arg?: any) => {},
    mutateAsync: async (_arg?: any) => {},
  };
}

export function useSignals() {
  return { signals: [], loading: false, isLoading: false };
}

export function useProposals() {
  return { proposals: [], loading: false, isLoading: false };
}

export function useTwinHandoff() {
  return { handoff: null, loading: false, isLoading: false };
}
