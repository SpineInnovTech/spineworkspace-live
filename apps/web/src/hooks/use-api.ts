/**
 * React Query hooks for IntegrateWise API
 *
 * Wraps api-client.ts route helpers with TanStack React Query for:
 * - Automatic caching and deduplication
 * - Background refetch and stale-while-revalidate
 * - Loading/error state management
 * - Mutation invalidation
 */

import { useQuery, useMutation, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import {
  workspace,
  pipeline,
  connector,
  intelligence,
  accelerator,
  knowledge,
  cognitive,
  brainstorm,
  billing,
  admin,
  agentColony,
  flowB,
  apiFetch,
  apiStream,
  type ApiError,
} from "@/lib/api-client";

// ─── Workspace ──────────────────────────────────────────────────────────────

export function useDashboard(domain: string) {
  return useQuery({
    queryKey: ["dashboard", domain],
    queryFn: () => workspace.dashboard(domain),
    enabled: !!domain,
    staleTime: 30_000,
  });
}

export function useSpace(spaceType: string) {
  return useQuery({
    queryKey: ["space", spaceType],
    queryFn: () => workspace.space(spaceType),
    enabled: !!spaceType,
  });
}

export function useNavigation() {
  return useQuery({
    queryKey: ["navigation"],
    queryFn: () => workspace.navigation(),
    staleTime: 5 * 60_000,
  });
}

export function useWorkspaceView(viewId: string, params?: Record<string, string>) {
  return useQuery({
    queryKey: ["workspace-view", viewId, params],
    queryFn: () => workspace.view(viewId, params),
    enabled: !!viewId,
  });
}

// ─── Pipeline / Entities ────────────────────────────────────────────────────

export function useEntities(params?: {
  type?: string;
  status?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: ["entities", params],
    queryFn: () => pipeline.entities(params),
    staleTime: 30_000,
  });
}

export function useEntity(entityId: string) {
  return useQuery({
    queryKey: ["entity", entityId],
    queryFn: () => pipeline.entity(entityId),
    enabled: !!entityId,
  });
}

export function usePipelineStatus() {
  return useQuery({
    queryKey: ["pipeline-status"],
    queryFn: () => pipeline.status(),
    refetchInterval: 30_000,
  });
}

export function useSchema(entityType?: string) {
  return useQuery({
    queryKey: ["schema", entityType],
    queryFn: () => pipeline.schema(entityType),
    staleTime: 5 * 60_000,
  });
}

// ─── Connectors ─────────────────────────────────────────────────────────────

export function useConnectors() {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["connectors"],
    queryFn: () => connector.listOAuth(),
    staleTime: 60_000,
  });

  const connectMutation = useMutation({
    mutationFn: async (provider: string) => {
      const result = await connector.authorize(provider);
      if (result.state) {
        sessionStorage.setItem("oauth_state", result.state);
      }
      return result;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["connectors"] }),
  });

  const disconnectMutation = useMutation({
    mutationFn: (provider: string) => connector.disconnect(provider),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["connectors"] }),
  });

  return {
    ...query,
    connectors: query.data,
    connect: connectMutation.mutateAsync,
    disconnect: disconnectMutation.mutateAsync,
    isConnecting: connectMutation.isPending,
    isDisconnecting: disconnectMutation.isPending,
  };
}

export function useConnectorStatus(provider: string) {
  return useQuery({
    queryKey: ["connector-status", provider],
    queryFn: () => connector.status(provider),
    enabled: !!provider,
    refetchInterval: 60_000,
  });
}

// ─── Intelligence / Signals ─────────────────────────────────────────────────

export function useSignals(params?: {
  severity?: string;
  agent?: string;
  entity_id?: string;
  goal_id?: string;
}) {
  return useQuery({
    queryKey: ["signals", params],
    queryFn: () => intelligence.signals(params),
    refetchInterval: 30_000,
  });
}

export function useSituations() {
  return useQuery({
    queryKey: ["situations"],
    queryFn: () => intelligence.situations(),
    refetchInterval: 30_000,
  });
}

export function useAgents() {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["agents"],
    queryFn: () => intelligence.agents(),
    staleTime: 5 * 60_000,
  });

  const updateAgent = useMutation({
    mutationFn: ({ agentId, config }: { agentId: string; config: any }) =>
      intelligence.updateAgent(agentId, config),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agents"] }),
  });

  return { ...query, updateAgent: updateAgent.mutateAsync };
}

// ─── Accelerator / Scoring ──────────────────────────────────────────────────

export function useHealthScore(params?: { entity_id?: string; domain?: string }) {
  return useQuery({
    queryKey: ["health-score", params],
    queryFn: () => accelerator.healthScore(params),
    enabled: !!params?.entity_id,
    staleTime: 5 * 60_000,
  });
}

export function useChurnPrediction(params?: { entity_id?: string }) {
  return useQuery({
    queryKey: ["churn-prediction", params],
    queryFn: () => accelerator.churnPrediction(params),
    enabled: !!params?.entity_id,
    staleTime: 5 * 60_000,
  });
}

// ─── Knowledge ──────────────────────────────────────────────────────────────

export function useKnowledgeSearch() {
  const [results, setResults] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: ({
      query,
      params,
    }: {
      query: string;
      params?: { limit?: number; type?: string };
    }) => knowledge.search(query, params),
    onSuccess: setResults,
  });

  return {
    results,
    search: mutation.mutateAsync,
    isSearching: mutation.isPending,
    error: mutation.error,
  };
}

export function useDocuments(params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ["documents", params],
    queryFn: () => knowledge.documents(params),
  });
}

export function useUploadDocument() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ file, metadata }: { file: File; metadata?: any }) =>
      knowledge.upload(file, metadata),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });
}

// ─── L2 Cognitive ───────────────────────────────────────────────────────────

export function useHITLQueue() {
  return useQuery({
    queryKey: ["hitl-queue"],
    queryFn: () => cognitive.hitlQueue(),
    refetchInterval: 15_000,
  });
}

export function useHITLAction() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({
      proposalId,
      action,
      comment,
    }: {
      proposalId: string;
      action: "approve" | "deny" | "request_changes";
      comment?: string;
    }) => cognitive.hitlAction(proposalId, action, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hitl-queue"] });
      qc.invalidateQueries({ queryKey: ["signals"] });
    },
  });
}

export function useEvidence(entityId: string) {
  return useQuery({
    queryKey: ["evidence", entityId],
    queryFn: () => cognitive.evidence(entityId),
    enabled: !!entityId,
  });
}

export function usePolicies() {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["policies"],
    queryFn: () => cognitive.policies(),
    staleTime: 5 * 60_000,
  });

  const updatePolicy = useMutation({
    mutationFn: (policy: any) => cognitive.updatePolicy(policy),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["policies"] }),
  });

  return { ...query, updatePolicy: updatePolicy.mutateAsync };
}

export function useAuditTrail(params?: { limit?: number; offset?: number; entity_id?: string }) {
  return useQuery({
    queryKey: ["audit-trail", params],
    queryFn: () => cognitive.audit(params),
  });
}

// ─── Brainstorm (SSE Streaming) ─────────────────────────────────────────────

export function useBrainstorm() {
  const [chunks, setChunks] = useState<any[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(
    async (query: string, context?: { entityId?: string; goalId?: string; domain?: string }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setChunks([]);
      setStreaming(true);
      setError(null);

      await brainstorm.start(
        { query, context },
        {
          onChunk: (data) => setChunks((prev) => [...prev, data]),
          onDone: () => setStreaming(false),
          onError: (err) => {
            setError(err);
            setStreaming(false);
          },
        },
        controller.signal
      );
    },
    []
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, []);

  return { chunks, streaming, error, start, stop };
}

// ─── Billing ────────────────────────────────────────────────────────────────

export function usePlans() {
  return useQuery({
    queryKey: ["billing-plans"],
    queryFn: () => billing.plans(),
    staleTime: 10 * 60_000,
  });
}

export function useSubscription() {
  return useQuery({
    queryKey: ["subscription"],
    queryFn: () => billing.subscription(),
    staleTime: 60_000,
  });
}

export function useEntitlements(tenantId: string) {
  return useQuery({
    queryKey: ["entitlements", tenantId],
    queryFn: () => billing.entitlements(tenantId),
    enabled: !!tenantId,
    staleTime: 60_000,
  });
}

export function useUsage(tenantId: string, metric?: string) {
  return useQuery({
    queryKey: ["usage", tenantId, metric],
    queryFn: () => billing.usage(tenantId, metric),
    enabled: !!tenantId,
    refetchInterval: 60_000,
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: ({ skuId, gateway }: { skuId: string; gateway?: "stripe" | "razorpay" }) =>
      billing.checkout(skuId, gateway),
  });
}

// ─── Agent Colony ───────────────────────────────────────────────────────────

export function useColonyRun() {
  return useMutation({
    mutationFn: (params: { objective: string; context?: any; constraints?: any }) =>
      agentColony.run(params),
  });
}

export function useColonyStatus(instanceId: string) {
  return useQuery({
    queryKey: ["colony", instanceId],
    queryFn: () => agentColony.status(instanceId),
    enabled: !!instanceId,
    refetchInterval: (query) => {
      const data = query.state.data as any;
      return data?.status === "completed" || data?.status === "failed" ? false : 3_000;
    },
  });
}

// ─── Flow B (Document Processing) ───────────────────────────────────────────

export function useDocumentProcessingStatus(documentId: string) {
  return useQuery({
    queryKey: ["flow-b-status", documentId],
    queryFn: () => flowB.status(documentId),
    enabled: !!documentId,
    refetchInterval: (query) => {
      const data = query.state.data as any;
      return data?.status === "completed" || data?.status === "failed" ? false : 5_000;
    },
  });
}

// ─── Gateway Health ─────────────────────────────────────────────────────────

export function useGatewayHealth() {
  return useQuery({
    queryKey: ["gateway-health"],
    queryFn: () => apiFetch("/health", { skipAuth: true }, "Health"),
    refetchInterval: 60_000,
    retry: 1,
  });
}
