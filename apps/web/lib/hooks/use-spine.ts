"use client";

/**
 * Spine read/write hooks.
 *
 * MIGRATION STATE — two auth models live in this file:
 *
 *  - useSpineEntities / useSpineRelated read through same-origin BFF routes under
 *    the verified Clerk session. These are the hooks with live Workbench consumers.
 *
 *  - The remaining hooks still take a client from useAuthSession(), which reads a
 *    bearer token and tenant id from localStorage. The Gateway only validates Clerk
 *    tokens (services/gateway/src/index.ts), so those calls return 401 today. Their
 *    only consumers are the legacy /app/* pages reachable from /login. They are left
 *    in place rather than half-migrated; retiring that cluster is a separate change.
 *
 * Do not add a new consumer of a useAuthSession-backed hook.
 */

import { useCallback, useState } from "react";
import useSWR from "swr";
import { useAuthSession } from "@/lib/integratewise";
import {
  getEntityTypes,
  getEntities,
  getEntity,
  createEntity,
  updateEntity,
  deleteEntity,
  getTimeline,
} from "@/lib/platform/spine";
import type {
  SpineEntity,
  SpineEntityType,
  SpineEntityFilter,
  SpineEntityListResponse,
  SpineTimelineEvent,
} from "@/lib/types/spine";

/**
 * Hook to fetch all entity types
 */
export function useEntityTypes() {
  const { client } = useAuthSession();

  const {
    data: entityTypes = [],
    isLoading,
    error,
    mutate,
  } = useSWR(client ? "spine:entity-types" : null, () => getEntityTypes(client!), {
    revalidateOnFocus: false,
    dedupingInterval: 5 * 60 * 1000,
  });

  return { entityTypes, isLoading, error, mutate };
}

/**
 * Hook to fetch entities of a specific type
 */
export function useSpineEntities(
  entityType: string | null,
  options: { limit?: number; offset?: number } = {}
) {
  const { limit = 50, offset = 0 } = options;

  // Reads through the same-origin BFF route, which resolves tenant and actor from
  // the verified Clerk session server-side. Previously this went browser-direct to
  // the Gateway with a token and tenant read from localStorage — the Gateway
  // rejects non-Clerk tokens, so every call returned 401.
  const { data, isLoading, error, mutate } = useSWR(
    entityType ? `/api/spine/entities?type=${encodeURIComponent(entityType)}&limit=${limit}&offset=${offset}` : null,
    async (url: string): Promise<SpineEntityListResponse> => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to load entities (${res.status})`);
      }
      const body = (await res.json()) as {
        entities?: SpineEntity[];
        total?: number;
        creamy?: boolean;
      };
      const entities = body.entities ?? [];
      return {
        entities,
        total: body.total ?? entities.length,
        hasMore: body.creamy ?? (body.total ?? 0) > offset + entities.length,
      } as SpineEntityListResponse;
    },
    { revalidateOnFocus: false }
  );

  return {
    entities: data?.entities || [],
    total: data?.total || 0,
    hasMore: data?.hasMore || false,
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to fetch a single entity
 */
export function useSpineEntity<T = Record<string, unknown>>(
  entityType: string | null,
  entityId: string | null
) {
  const { client } = useAuthSession();

  const {
    data: entity,
    isLoading,
    error,
    mutate,
  } = useSWR(
    client && entityType && entityId ? [`spine:entity:${entityType}:${entityId}`] : null,
    () => getEntity<T>(client!, entityType!, entityId!),
    { revalidateOnFocus: false }
  );

  return { entity, isLoading, error, mutate };
}

/**
 * Hook to create a new entity
 */
export function useCreateSpineEntity(entityType: string) {
  const { client } = useAuthSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(
    async (data: Record<string, unknown>, metadata?: Record<string, unknown>) => {
      if (!client) {
        setError("Not authenticated");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const newEntity = await createEntity(client, entityType, data, metadata);
        return newEntity;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create entity";
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [client, entityType]
  );

  return { create, isLoading, error };
}

/**
 * Hook to update an entity
 */
export function useUpdateSpineEntity(entityType: string, entityId: string) {
  const { client, session } = useAuthSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(
    async (data: Record<string, unknown>) => {
      if (!client) {
        setError("Not authenticated");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const updated = await updateEntity(client, entityType, entityId, data, session?.user?.id);
        return updated;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update entity";
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [client, entityType, entityId, session?.user?.id]
  );

  return { update, isLoading, error };
}

/**
 * Hook to delete an entity
 */
export function useDeleteSpineEntity(entityType: string) {
  const { client, session } = useAuthSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const delete_ = useCallback(
    async (entityId: string) => {
      if (!client) {
        setError("Not authenticated");
        return false;
      }

      setIsLoading(true);
      setError(null);

      try {
        await deleteEntity(client, entityType, entityId, session?.user?.id);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to delete entity";
        setError(message);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [client, entityType, session?.user?.id]
  );

  return { delete: delete_, isLoading, error };
}

/**
 * Hook to fetch entity timeline
 */
export function useSpineTimeline(
  entityType: string | null,
  entityId: string | null,
  limit: number = 50
) {
  // Reads through the same-origin BFF route, which now proxies real Spine
  // activities under the verified session.
  const {
    data: timeline = [],
    isLoading,
    error,
    mutate,
  } = useSWR(
    entityId ? `/api/spine/timeline?entityId=${encodeURIComponent(entityId)}&limit=${limit}` : null,
    async (url: string): Promise<SpineTimelineEvent[]> => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to load timeline (${res.status})`);
      const body = (await res.json()) as { data?: SpineTimelineEvent[] };
      return body.data ?? [];
    },
    { revalidateOnFocus: false }
  );

  return { timeline, isLoading, error, mutate };
}

/**
 * Hook to fetch related entities
 */
export function useSpineRelated(entityId: string | null) {
  // Unimplemented: this has always resolved to an empty list. Kept so consumers
  // keep their shape; wire it to a BFF route when related-entity reads exist.
  const {
    data: related = [],
    isLoading,
    error,
    mutate,
  } = useSWR(entityId ? [`spine:related:${entityId}`] : null, async () => [], {
    revalidateOnFocus: false,
  });

  return { related, isLoading, error, mutate };
}
