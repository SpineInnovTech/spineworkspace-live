"use client";

import type { L2Decision, L2Insight, L2Recommendation, L2ViewContext } from "@/lib/l2-client";

const emptyMutation = {
  isPending: false,
  mutate: (_value?: unknown) => {},
  mutateAsync: async (_value?: unknown) => undefined,
};

export function useL2Insights(_context: L2ViewContext | null) {
  return { data: [] as L2Insight[], isLoading: false, error: null };
}

export function useL2Recommendations(
  _context: L2ViewContext | null,
  _filters?: Record<string, unknown>
) {
  return { data: [] as L2Recommendation[], isLoading: false, error: null };
}

export function useL2Decisions(_context: L2ViewContext | null, _filters?: Record<string, unknown>) {
  return { data: [] as L2Decision[], isLoading: false, error: null };
}

export function useL2DismissInsight(_context: L2ViewContext | null) {
  return emptyMutation;
}

export function useL2Decide(_context: L2ViewContext | null) {
  return emptyMutation;
}
