"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Knowledge Service Client
 *
 * Manages:
 * - Document storage & indexing
 * - Semantic search
 * - RAG context retrieval
 * - Knowledge artifacts
 *
 * Service: services/knowledge
 * Routes: /api/v1/knowledge/*
 */

export interface Document {
  id: string;
  tenantId: string;
  title: string;
  content: string;
  contentType: "text" | "markdown" | "html";
  source?: string;
  tags: string[];
  status: "published" | "draft" | "archived";
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface Article {
  id: string;
  documentId: string;
  title: string;
  summary: string;
  content: string;
  keywords: string[];
  relatedArticleIds: string[];
  viewCount: number;
  updatedAt: string;
}

export interface SearchResult {
  documentId: string;
  title: string;
  excerpt: string;
  relevanceScore: number;
  tags: string[];
}

export interface EmbeddingMetadata {
  documentId: string;
  chunkIndex: number;
  tokenCount: number;
  modelUsed: string;
}

export interface RAGContext {
  documents: { id: string; content: string; relevance: number }[];
  summary: string;
  keywords: string[];
  confidence: number;
}

export class KnowledgeClient extends ServiceClient {
  /**
   * List documents (paginated)
   */
  async listDocuments(
    tenantId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Document>> {
    return this.get<PaginatedResponse<Document>>(
      `/knowledge/documents?tenantId=${tenantId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Get a document
   */
  async getDocument(documentId: string): Promise<Document> {
    return this.get<Document>(`/knowledge/documents/${documentId}`);
  }

  /**
   * Create a document
   */
  async createDocument(input: Omit<Document, "id" | "createdAt" | "updatedAt">): Promise<Document> {
    return this.post<Document>("/knowledge/documents", input);
  }

  /**
   * Update a document
   */
  async updateDocument(documentId: string, input: Partial<Document>): Promise<Document> {
    return this.patch<Document>(`/knowledge/documents/${documentId}`, input);
  }

  /**
   * Delete a document
   */
  async deleteDocument(documentId: string): Promise<void> {
    await this.delete(`/knowledge/documents/${documentId}`);
  }

  /**
   * Search documents with semantic search
   */
  async search(
    tenantIdOrQuery: string,
    queryOrFilters?:
      | string
      | {
          tags?: string[];
          source?: string;
          limit?: number;
        },
    filters?: {
      tags?: string[];
      source?: string;
      limit?: number;
    }
  ): Promise<SearchResult[]> {
    const tenantId = typeof queryOrFilters === "string" ? tenantIdOrQuery : "default";
    const query = typeof queryOrFilters === "string" ? queryOrFilters : tenantIdOrQuery;
    const activeFilters = typeof queryOrFilters === "object" ? queryOrFilters : filters;
    const params = new URLSearchParams({
      tenantId,
      q: query,
      ...(activeFilters?.tags && { tags: activeFilters.tags.join(",") }),
      ...(activeFilters?.source && { source: activeFilters.source }),
      ...(activeFilters?.limit && { limit: String(activeFilters.limit) }),
    });
    return this.get<SearchResult[]>(`/knowledge/search?${params}`);
  }

  async uploadDocument(file: any): Promise<Document> {
    return this.post<Document>("/knowledge/documents/upload", { name: file?.name || "document" });
  }

  /**
   * Get RAG context for a query
   */
  async getRagContext(
    tenantId: string,
    query: string,
    options?: {
      limit?: number;
      minRelevance?: number;
    }
  ): Promise<RAGContext> {
    const params = new URLSearchParams({
      tenantId,
      q: query,
      ...(options?.limit && { limit: String(options.limit) }),
      ...(options?.minRelevance && { minRelevance: String(options.minRelevance) }),
    });
    return this.get<RAGContext>(`/knowledge/rag?${params}`);
  }

  /**
   * Batch index documents for embeddings
   */
  async indexDocuments(documentIds: string[]): Promise<{ indexed: number; failed: number }> {
    return this.post<{ indexed: number; failed: number }>("/knowledge/index", {
      documentIds,
    });
  }

  /**
   * List articles
   */
  async listArticles(tenantId: string, page = 1, limit = 20): Promise<PaginatedResponse<Article>> {
    return this.get<PaginatedResponse<Article>>(
      `/knowledge/articles?tenantId=${tenantId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Get related documents
   */
  async getRelatedDocuments(documentId: string, limit = 10): Promise<Document[]> {
    return this.get<Document[]>(`/knowledge/documents/${documentId}/related?limit=${limit}`);
  }

  /**
   * Get embedding metadata
   */
  async getEmbeddingMetadata(documentId: string): Promise<EmbeddingMetadata[]> {
    return this.get<EmbeddingMetadata[]>(`/knowledge/documents/${documentId}/embeddings`);
  }

  /**
   * Rebuild search index
   */
  async rebuildIndex(tenantId: string): Promise<{ rebuilt: boolean; documentCount: number }> {
    return this.post<{ rebuilt: boolean; documentCount: number }>(
      `/knowledge/index/rebuild?tenantId=${tenantId}`,
      {}
    );
  }
}

export const knowledgeClient = new KnowledgeClient();
