import { apiFetch } from '../../../lib/api-client';
import type {
  KnowledgeDocument,
  KnowledgeTopic,
  KnowledgeSearchResult,
  InboxItem,
  Session,
} from '../types';

/**
 * List documents — routes through Gateway → Knowledge search with empty query.
 * Gateway rewrites /api/v1/knowledge/documents → /knowledge/search
 * so we POST with a broad query instead of GET.
 */
export async function fetchDocuments(params?: Record<string, any>): Promise<KnowledgeDocument[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/search', {
      method: 'POST',
      body: { query: params?.query || '*', top_k: params?.limit || 50, type: 'hybrid' },
    });
    const results = data?.data?.results || data?.results || [];
    return results.map((r: any) => ({
      id: r.id || r.chunk_id,
      title: r.document_title || r.title || 'Document',
      content: r.content || r.snippet || '',
      source_type: r.source_type || 'file',
      created_at: r.created_at,
      ...r,
    }));
  } catch (err) {
    console.error('Failed to fetch documents:', err);
    return [];
  }
}

export async function fetchTopics(): Promise<KnowledgeTopic[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/topics');
    return data?.data || data || [];
  } catch (err) {
    console.error('Failed to fetch topics:', err);
    return [];
  }
}

export async function getTopics(): Promise<KnowledgeTopic[]> {
  return fetchTopics();
}

export async function saveTopic(topic: Partial<KnowledgeTopic>): Promise<KnowledgeTopic> {
  try {
    if (topic.id) {
      const data = await apiFetch<KnowledgeTopic>(`/api/v1/knowledge/topics/${topic.id}`, {
        method: 'PUT',
        body: topic,
      });
      return data;
    } else {
      const data = await apiFetch<KnowledgeTopic>('/api/v1/knowledge/topics', {
        method: 'POST',
        body: topic,
      });
      return data;
    }
  } catch (err) {
    console.error('Failed to save topic:', err);
    throw err;
  }
}

export async function deleteTopic(id: string): Promise<void> {
  try {
    await apiFetch(`/api/v1/knowledge/topics/${id}`, { method: 'DELETE' });
  } catch (err) {
    console.error('Failed to delete topic:', err);
    throw err;
  }
}

export async function searchKnowledge(query: string): Promise<KnowledgeSearchResult[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/search', {
      method: 'POST',
      body: { query },
    });
    return data?.data?.results || data?.results || [];
  } catch (err) {
    console.error('Failed to search knowledge:', err);
    return [];
  }
}

/**
 * Search sessions — backend expects POST /knowledge/search/sessions.
 * Gateway rewrites /api/v1/knowledge/sessions → /knowledge/search/sessions.
 */
export async function searchSessions(query: string): Promise<Session[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/sessions', {
      method: 'POST',
      body: { query },
    });
    return data?.data?.results || data?.results || [];
  } catch (err) {
    console.error('Failed to search sessions:', err);
    return [];
  }
}

/**
 * Inbox — reuse Knowledge memories as inbox items.
 * No dedicated backend endpoint; fetch from memories.
 */
export async function fetchInbox(): Promise<InboxItem[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/memories');
    const items = data?.data || [];
    return items.map((m: any) => ({
      id: m.id,
      title: m.content?.slice(0, 80) || 'Memory item',
      type: m.type || 'insight',
      status: m.status || 'active',
      created_at: m.created_at,
    }));
  } catch (err) {
    console.error('Failed to fetch inbox:', err);
    return [];
  }
}

/**
 * List sessions — backend expects POST, not GET.
 * Gateway rewrites /api/v1/knowledge/sessions → /knowledge/search/sessions.
 */
export async function getSessions(): Promise<Session[]> {
  try {
    const data = await apiFetch<any>('/api/v1/knowledge/sessions', {
      method: 'POST',
      body: { query: '*', top_k: 50 },
    });
    return data?.data?.results || data?.results || [];
  } catch (err) {
    console.error('Failed to fetch sessions:', err);
    return [];
  }
}

export async function processDocument(id: string): Promise<void> {
  try {
    await apiFetch(`/api/v1/knowledge/reprocess/${id}`, { method: 'POST' });
  } catch (err) {
    console.error('Failed to process document:', err);
    throw err;
  }
}
