"use client";

export function useSuccessCSPage(_section: string) {
  return {
    data: null as any,
    isLoading: false,
    error: null as Error | null,
    refetch: async () => ({ data: null }),
  };
}

export function useActOnInsight() {
  return {
    isPending: false,
    mutate: (_value?: unknown) => {},
    mutateAsync: async (_value?: unknown) => undefined,
  };
}
