"use client";

export function useProposals(_filters?: Record<string, unknown>) {
  return {
    proposals: [] as any[],
    isLoading: false,
    approve: async (_id: string) => undefined,
    reject: async (_id: string, _reason?: string) => undefined,
    isApproving: false,
    isRejecting: false,
  };
}
