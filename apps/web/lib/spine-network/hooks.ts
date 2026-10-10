"use client";

/**
 * MCP Pool React Hooks
 * Convenient data-fetching layer for workbenches using SWR for caching and deduplication
 */

import { useCallback, useState } from "react";
import useSWR from "swr";
import { SpineNetworkClient, SpineNetworkError } from "./client";
import type {
  SpineQueryRequest,
  SpineQueryResponse,
  SpineSearchRequest,
  SpineSearchResponse,
  MemoryReadRequest,
  MemoryReadResponse,
  MemoryProposeResponse,
  InboxListRequest,
  InboxListResponse,
  ConnectorsStatusResponse,
  EntityGetRequest,
  EntityGetResponse,
  EmailSendRequest,
  RecordUpdateRequest,
  RecordCreateRequest,
  RecordDeleteRequest,
  TaskUpdateRequest,
  ApprovalRespondRequest,
  EntityLinkRequest,
  NotificationListRequest,
  NotificationListResponse,
  NotificationMarkReadRequest,
} from "./client";

/**
 * Hook to get the MCP Pool client instance
 */
export function useSpineNetworkClient() {
  const [client] = useState(() => {
    // Get from session or initialize with tenant context
    // This will be injected by the app context
    return new SpineNetworkClient({
      mpcUrl: process.env.NEXT_PUBLIC_MCP_POOL_URL || "https://mcp.spineworkspace.com",
      tenantId: "",
      userId: undefined,
    });
  });

  return client;
}

/**
 * Hook to query entities through Spine
 */
export function useSpineQuery(
  request: SpineQueryRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error, mutate } = useSWR<SpineQueryResponse>(
    request ? ["spine-query", JSON.stringify(request)] : null,
    () => (request ? client.spineQuery(request) : null),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 2 * 60 * 1000,
    }
  );

  return {
    data: data || {
      entities: [],
      total: 0,
      limit: request?.limit || 50,
      offset: request?.offset || 0,
      hasMore: false,
    },
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to search entities across Spine
 */
export function useSpineSearch(
  request: SpineSearchRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error } = useSWR<SpineSearchResponse>(
    request ? ["spine-search", JSON.stringify(request)] : null,
    () => (request ? client.spineSearch(request) : null),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 1 * 60 * 1000,
    }
  );

  return {
    data: data || { results: [] },
    isLoading,
    error,
  };
}

/**
 * Hook to read memory for user/team/org scope
 */
/**
 * Browser reads go through the session BFF (`/api/workbench/memory-read`) —
 * direct MCP /tool/ execution is disabled in the browser by design.
 */
/**
 * Browser tool calls go through the session BFF (`/api/workbench/tool/<name>`)
 * — direct MCP /tool/ execution is disabled in the browser by design.
 */
async function callToolViaBff<TReq, TRes>(tool: string, request: TReq): Promise<TRes> {
  const response = await fetch(`/api/workbench/tool/${tool}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    throw new SpineNetworkError(`${tool} failed (${response.status})`, response.status);
  }
  return (await response.json()) as TRes;
}

async function readMemoryViaBff(request: MemoryReadRequest): Promise<MemoryReadResponse> {
  return callToolViaBff<MemoryReadRequest, MemoryReadResponse>("memory.read", request);
}

export function useMemoryRead(
  request: MemoryReadRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error, mutate } = useSWR<MemoryReadResponse>(
    request ? ["memory-read", JSON.stringify(request)] : null,
    () => (request ? readMemoryViaBff(request) : null),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 30 * 1000, // 30s for fresh memory context
    }
  );

  return {
    data: data || { memory: { scope: "", scopeId: "", entries: [] } },
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to propose writes to memory (through governance)
 */
export function useMemoryPropose() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const propose = useCallback(
    async (request: Parameters<typeof client.memoryPropose>[0]) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await callToolViaBff<typeof request, MemoryProposeResponse>("memory.propose", request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to propose memory";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { propose, isLoading, error };
}

/**
 * Hook to fetch inbox items
 */
export function useInboxList(
  request: InboxListRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error, mutate } = useSWR<InboxListResponse>(
    request ? ["inbox-list", JSON.stringify(request)] : null,
    () => (request ? callToolViaBff<typeof request, InboxListResponse>("inbox.list", request) : null),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 30 * 1000, // 30s for fresh inbox
    }
  );

  return {
    data: data || { items: [], total: 0 },
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to check connector status
 */
export function useConnectorsStatus(options: { revalidate?: boolean } = {}) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error, mutate } = useSWR<ConnectorsStatusResponse>(
    "connectors-status",
    () => client.connectorsStatus(),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 5 * 60 * 1000,
    }
  );

  return {
    data: data || { connectors: [] },
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to fetch single entity with relationships
 */
export function useEntityGet(
  request: EntityGetRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error } = useSWR<EntityGetResponse>(
    request ? ["entity-get", JSON.stringify(request)] : null,
    () => (request ? client.entityGet(request) : null),
    {
      revalidateOnFocus: options.revalidate ?? false,
      dedupingInterval: 2 * 60 * 1000,
    }
  );

  return {
    data,
    isLoading,
    error,
  };
}

/**
 * Hook to send/reply to emails
 */
export function useEmailSend() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (request: EmailSendRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.emailSend(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to send email";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { send, isLoading, error };
}

/**
 * Hook to update records through governance
 */
export function useRecordUpdate() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(
    async (request: RecordUpdateRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.recordUpdate(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update record";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { update, isLoading, error };
}

/**
 * Hook to create new records
 */
export function useRecordCreate() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(
    async (request: RecordCreateRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.recordCreate(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create record";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { create, isLoading, error };
}

/**
 * Hook to delete records through governance
 */
export function useRecordDelete() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = useCallback(
    async (request: RecordDeleteRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.recordDelete(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to delete record";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { remove, isLoading, error };
}

/**
 * Hook to update task status/assignment
 */
export function useTaskUpdate() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(
    async (request: TaskUpdateRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.taskUpdate(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update task";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { update, isLoading, error };
}

/**
 * Hook to respond to approval requests
 */
export function useApprovalRespond() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const respond = useCallback(
    async (request: ApprovalRespondRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.approvalRespond(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to respond to approval";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { respond, isLoading, error };
}

/**
 * Hook to link entities together
 */
export function useEntityLink() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const link = useCallback(
    async (request: EntityLinkRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await client.entityLink(request);
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to link entities";
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { link, isLoading, error };
}

/**
 * Hook to fetch notifications
 */
export function useNotificationsList(
  request: NotificationListRequest | null,
  options: { revalidate?: boolean } = {}
) {
  const client = useSpineNetworkClient();

  const { data, isLoading, error, mutate } = useSWR<NotificationListResponse>(
    request ? ["notifications-list", JSON.stringify(request)] : null,
    () => (request ? client.notificationsList(request) : null),
    {
      revalidateOnFocus: options.revalidate ?? true,
      dedupingInterval: 15 * 1000,
    }
  );

  return {
    data: data || { notifications: [], total: 0, unreadCount: 0 },
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to mark notifications as read
 */
export function useNotificationsMarkRead() {
  const client = useSpineNetworkClient();
  const [isLoading, setIsLoading] = useState(false);

  const markRead = useCallback(
    async (request: NotificationMarkReadRequest) => {
      setIsLoading(true);
      try {
        const result = await client.notificationsMarkRead(request);
        return result;
      } catch (err) {
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [client]
  );

  return { markRead, isLoading };
}
