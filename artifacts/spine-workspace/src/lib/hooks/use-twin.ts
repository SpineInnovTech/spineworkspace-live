"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useSWR from "swr";
import type { TwinProposal } from "@/lib/ai/twin/engine";
import { WorkspaceTwinAnswerSchema, WorkspaceTwinSignalsSchema, type WorkspaceTwinAnswer, type WorkspaceTwinSignals } from "@spineworkspace/contracts";

type TwinScope = WorkspaceTwinAnswer["scope"];
const scopeKey = (scope?: TwinScope) => scope ? JSON.stringify([scope.tenantId, scope.workspaceId, scope.principalId]) : null;
const ownerPayload = (value: unknown): unknown => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { success, action, ...data } = value as Record<string, unknown>;
  return success === true && ["ask", "signals"].includes(String(action)) ? data : null;
};

/**
 * Hook to analyze a situation with the Twin
 */
export function useTwinAnalysis(scope?: TwinScope) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = scopeKey(scope), current = useRef(key), pending = useRef<AbortController | null>(null);
  current.current = key;
  useEffect(() => {
    pending.current?.abort(); setIsLoading(false); setError(null);
    return () => pending.current?.abort();
  }, [key]);
  const analyze = useCallback(async (prompt: string, context?: string): Promise<WorkspaceTwinAnswer | null> => {
    if (!scope || !key) { setError("Choose a verified workspace before asking Twin."); return null; }
    pending.current?.abort(); const controller = new AbortController(); pending.current = controller;
    setIsLoading(true); setError(null);
    try {
      const response = await fetch("/api/twin", {
        method: "POST", headers: { "Content-Type": "application/json", "x-expected-workspace-id": scope.workspaceId },
        body: JSON.stringify({ action: "analyze", query: context?.trim() ? `${prompt}\n\nUser-supplied context (not canonical evidence):\n${context}` : prompt }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Twin could not complete this answer.");
      const parsed = WorkspaceTwinAnswerSchema.safeParse(ownerPayload(await response.json()));
      if (!parsed.success || scopeKey(parsed.data.scope) !== key) throw new Error("Twin returned an unverified workspace response.");
      return controller.signal.aborted || current.current !== key ? null : parsed.data;
    } catch (err) {
      if (!controller.signal.aborted && current.current === key) setError(err instanceof Error ? err.message : "Twin is unavailable.");
      return null;
    } finally { if (current.current === key && pending.current === controller) setIsLoading(false); }
  }, [key, scope]);
  return { analyze, isLoading, error };
}

/**
 * Hook to execute a Twin proposal
 */
export function useTwinExecute() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (proposal: TwinProposal): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "execute",
          proposal,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to execute Twin proposal");
      }

      const data = await response.json();
      return data.success;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { execute, isLoading, error };
}

/**
 * Hook to get Twin signals
 */
export function useTwinSignals(scope?: TwinScope) {
  const key = scopeKey(scope);
  const { data, isLoading, error, mutate } = useSWR<WorkspaceTwinSignals>(
    key ? ["workspace-twin-signals", key] : null,
    async () => {
      if (!scope) throw new Error("Choose a verified workspace before reading Twin evidence.");
      const response = await fetch("/api/twin", {
        method: "POST", headers: { "Content-Type": "application/json", "x-expected-workspace-id": scope.workspaceId },
        body: JSON.stringify({ action: "signals" }),
      });
      if (!response.ok) throw new Error("Twin evidence is unavailable.");
      const parsed = WorkspaceTwinSignalsSchema.safeParse(ownerPayload(await response.json()));
      if (!parsed.success || scopeKey(parsed.data.scope) !== key) throw new Error("Twin returned unverified workspace evidence.");
      return parsed.data;
    },
    { revalidateOnFocus: false, refreshInterval: 30000, keepPreviousData: false }
  );
  const evidence = !error && data && scopeKey(data.scope) === key ? data : null;
  return { signals: evidence?.signals ?? [], evidence, isLoading, error, refresh: mutate };
}
