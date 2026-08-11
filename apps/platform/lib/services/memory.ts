"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Memory & Continuity Service Client
 *
 * Manages:
 * - Agent memory & session state
 * - Conversation continuity
 * - Memory ledger & lifecycle
 *
 * Services: services/continuity, services/iw-agent-runtime
 * Routes: /api/v1/memory/*
 */

export interface MemoryEntry {
  id: string;
  sessionId: string;
  tenantId: string;
  type: "user" | "assistant" | "context" | "tool_result";
  content: string;
  metadata?: Record<string, unknown>;
  importance: number; // 0-100
  ttl?: number; // seconds
  createdAt: string;
  expiresAt?: string;
}

export interface ConversationSession {
  id: string;
  tenantId: string;
  agentId: string;
  userId: string;
  title?: string;
  status: "active" | "paused" | "completed" | "archived";
  memoryCount: number;
  startedAt: string;
  lastActivityAt: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface ContinuityLedger {
  id: string;
  sessionId: string;
  timestamp: string;
  eventType: "memory_added" | "memory_updated" | "memory_deleted" | "session_resumed";
  data: Record<string, unknown>;
}

export interface MemoryRecall {
  entries: MemoryEntry[];
  context: string;
  relevance: number;
  confidenceScore: number;
}

export interface SessionSnapshot {
  sessionId: string;
  timestamp: string;
  memoryCount: number;
  totalTokens: number;
  summary: string;
}

export class MemoryClient extends ServiceClient {
  /**
   * Create a new conversation session
   */
  async createSession(input: {
    tenantId: string;
    agentId: string;
    userId: string;
    title?: string;
  }): Promise<ConversationSession> {
    return this.post<ConversationSession>("/memory/sessions", input);
  }

  /**
   * Get a conversation session
   */
  async getSession(sessionId: string): Promise<ConversationSession> {
    return this.get<ConversationSession>(`/memory/sessions/${sessionId}`);
  }

  /**
   * List sessions for a tenant
   */
  async listSessions(
    tenantId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<ConversationSession>> {
    return this.get<PaginatedResponse<ConversationSession>>(
      `/memory/sessions?tenantId=${tenantId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Update session
   */
  async updateSession(
    sessionId: string,
    input: Partial<ConversationSession>
  ): Promise<ConversationSession> {
    return this.patch<ConversationSession>(`/memory/sessions/${sessionId}`, input);
  }

  /**
   * Save session data helper
   */
  async saveSession(sessionId: string, data: any): Promise<ConversationSession> {
    return this.updateSession(sessionId, { metadata: data });
  }

  /**
   * Close/complete a session
   */
  async closeSession(sessionId: string): Promise<ConversationSession> {
    return this.put<ConversationSession>(`/memory/sessions/${sessionId}`, { status: "completed" });
  }

  /**
   * Add memory entry to session
   */
  async addMemory(input: {
    sessionId: string;
    type: MemoryEntry["type"];
    content: string;
    importance?: number;
    ttl?: number;
    metadata?: Record<string, unknown>;
  }): Promise<MemoryEntry> {
    return this.post<MemoryEntry>("/memory/entries", input);
  }

  /**
   * Get memory entry
   */
  async getMemory(memoryId: string): Promise<MemoryEntry> {
    return this.get<MemoryEntry>(`/memory/entries/${memoryId}`);
  }

  /**
   * List memory entries for a session
   */
  async listMemory(
    sessionId: string,
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<MemoryEntry>> {
    return this.get<PaginatedResponse<MemoryEntry>>(
      `/memory/entries?sessionId=${sessionId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Update memory entry
   */
  async updateMemory(memoryId: string, input: Partial<MemoryEntry>): Promise<MemoryEntry> {
    return this.patch<MemoryEntry>(`/memory/entries/${memoryId}`, input);
  }

  /**
   * Delete memory entry
   */
  async deleteMemory(memoryId: string): Promise<void> {
    await this.delete(`/memory/entries/${memoryId}`);
  }

  /**
   * Recall relevant memories for a query
   */
  async recallMemories(sessionId: string, query: string, limit = 10): Promise<MemoryRecall> {
    return this.get<MemoryRecall>(
      `/memory/sessions/${sessionId}/recall?query=${encodeURIComponent(query)}&limit=${limit}`
    );
  }

  /**
   * Get continuity ledger entries
   */
  async getLedger(
    sessionId: string,
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<ContinuityLedger>> {
    return this.get<PaginatedResponse<ContinuityLedger>>(
      `/memory/ledger?sessionId=${sessionId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Create session snapshot
   */
  async createSnapshot(sessionId: string): Promise<SessionSnapshot> {
    return this.post<SessionSnapshot>(`/memory/sessions/${sessionId}/snapshot`, {});
  }

  /**
   * Get session snapshot
   */
  async getSnapshot(sessionId: string): Promise<SessionSnapshot> {
    return this.get<SessionSnapshot>(`/memory/sessions/${sessionId}/snapshot`);
  }

  /**
   * Resume session from snapshot
   */
  async resumeSession(sessionId: string): Promise<ConversationSession> {
    return this.put<ConversationSession>(`/memory/sessions/${sessionId}`, { status: "active" });
  }

  /**
   * Clear all memory for a session
   */
  async clearMemory(sessionId: string): Promise<{ deletedCount: number }> {
    return this.delete<{ deletedCount: number }>(`/memory/sessions/${sessionId}/memory`);
  }
}

export const memoryClient = new MemoryClient();
