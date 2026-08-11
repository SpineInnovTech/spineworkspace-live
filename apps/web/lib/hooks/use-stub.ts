"use client";

export function useL2() {
  return { data: null, loading: false, error: null };
}

export function useProposals() {
  return { proposals: [], loading: false };
}

export function useSignals() {
  return { signals: [], loading: false };
}

export function useTwinHandoff() {
  return { handoff: null, loading: false };
}

export function useAuth() {
  return {
    user: { id: "current-user", name: "User", email: "", role: "member" },
    isAuthenticated: true,
    loading: false,
  };
}

export function useL2Insights() {
  return { insights: [], loading: false, error: null };
}

export function useL2Recommendations() {
  return { recommendations: [], loading: false, error: null };
}
