/**
 * Document Repository
 * Database access layer for document triage operations
 */

import { Pool } from "pg";

interface Document {
  id: string;
  content_hash: string;
  title: string;
  content: string;
  source_repo: string;
  source_path: string;
  created_at: Date;
  updated_at: Date;
  is_duplicate: boolean;
  duplicate_of?: string;
  enhancement_of?: string;
  decision_version: number;
  status: string;
}

interface DocumentWithSimilarity extends Document {
  similarity: number;
}

interface Evolution {
  id: string;
  document_id: string;
  previous_version_id?: string;
  change_type: string;
  change_summary: string;
  similarity_score?: number;
  changed_at: Date;
}

interface Decision {
  id: string;
  decision_key: string;
  current_value: string;
  document_id: string;
  version: number;
  first_seen_at: Date;
  last_updated_at: Date;
  is_active: boolean;
}

interface DecisionHistoryEntry {
  id: string;
  decision_id: string;
  version: number;
  value: string;
  document_id: string;
  replaced_by?: string;
  change_reason?: string;
  changed_at: Date;
}

export class DocumentRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.NEON_DATABASE_URL,
    });
  }

  /**
   * Create a new document
   */
  async create(document: Omit<Document, "id" | "created_at" | "updated_at">): Promise<Document> {
    const query = `
      INSERT INTO documents (content_hash, title, content, source_repo, source_path, is_duplicate, duplicate_of, enhancement_of, decision_version, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      document.content_hash,
      document.title,
      document.content,
      document.source_repo,
      document.source_path,
      document.is_duplicate,
      document.duplicate_of || null,
      document.enhancement_of || null,
      document.decision_version,
      document.status,
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find document by content hash
   */
  async findByHash(contentHash: string): Promise<Document | null> {
    const query = "SELECT * FROM documents WHERE content_hash = $1";
    const result = await this.pool.query(query, [contentHash]);
    return result.rows[0] || null;
  }

  /**
   * Find document by ID
   */
  async findById(id: string): Promise<Document | null> {
    const query = "SELECT * FROM documents WHERE id = $1";
    const result = await this.pool.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find similar documents by embedding
   */
  async findSimilarByEmbedding(
    embedding: number[],
    threshold: number,
    limit: number
  ): Promise<DocumentWithSimilarity[]> {
    const query = `
      SELECT 
        d.*,
        1 - (e.embedding <=> $1::vector) as similarity
      FROM documents d
      JOIN document_embeddings e ON d.id = e.document_id
      WHERE d.is_duplicate = false
      ORDER BY e.embedding <=> $1::vector
      LIMIT $2
    `;

    const result = await this.pool.query(query, [embedding, limit]);

    return result.rows
      .filter((row) => row.similarity >= threshold)
      .map((row) => ({
        ...row,
        similarity: parseFloat(row.similarity),
      }));
  }

  /**
   * Update document
   */
  async update(id: string, updates: Partial<Document>): Promise<Document> {
    const fields = Object.keys(updates).filter((key) => key !== "id");
    const values = Object.values(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(", ");

    const query = `
      UPDATE documents
      SET ${setClause}
      WHERE id = $1
      RETURNING *
    `;

    const result = await this.pool.query(query, [id, ...values]);
    return result.rows[0];
  }

  /**
   * Create evolution record
   */
  async createEvolution(evolution: Omit<Evolution, "id" | "changed_at">): Promise<void> {
    const query = `
      INSERT INTO document_evolution (document_id, previous_version_id, change_type, change_summary, similarity_score, changed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;

    await this.pool.query(query, [
      evolution.document_id,
      evolution.previous_version_id || null,
      evolution.change_type,
      evolution.change_summary,
      evolution.similarity_score || null,
      evolution.changed_at,
    ]);
  }

  /**
   * Get evolution history for a document
   */
  async getEvolutionHistory(documentId: string): Promise<Evolution[]> {
    const query = `
      SELECT * FROM document_evolution
      WHERE document_id = $1
      ORDER BY changed_at DESC
    `;

    const result = await this.pool.query(query, [documentId]);
    return result.rows;
  }

  /**
   * Find active decision
   */
  async findActiveDecision(decisionKey: string): Promise<Decision | null> {
    const query = `
      SELECT * FROM decisions
      WHERE decision_key = $1 AND is_active = true
    `;

    const result = await this.pool.query(query, [decisionKey]);
    return result.rows[0] || null;
  }

  /**
   * Create decision
   */
  async createDecision(
    decision: Omit<Decision, "id" | "first_seen_at" | "last_updated_at" | "is_active">
  ): Promise<Decision> {
    const query = `
      INSERT INTO decisions (decision_key, current_value, document_id, version, first_seen_at, last_updated_at, is_active)
      VALUES ($1, $2, $3, $4, NOW(), NOW(), true)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      decision.decisionKey,
      decision.currentValue,
      decision.documentId,
      decision.version,
    ]);

    return result.rows[0];
  }

  /**
   * Upsert decision
   */
  async upsertDecision(decision: {
    decisionKey: string;
    currentValue: string;
    documentId: string;
    version: number;
    lastUpdatedAt: Date;
  }): Promise<Decision> {
    const query = `
      INSERT INTO decisions (decision_key, current_value, document_id, version, first_seen_at, last_updated_at, is_active)
      VALUES ($1, $2, $3, $4, NOW(), $5, true)
      ON CONFLICT (decision_key)
      DO UPDATE SET
        current_value = $2,
        document_id = $3,
        version = $4,
        last_updated_at = $5,
        is_active = true
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      decision.decisionKey,
      decision.currentValue,
      decision.documentId,
      decision.version,
      decision.lastUpdatedAt,
    ]);

    return result.rows[0];
  }

  /**
   * Create decision history entry
   */
  async createDecisionHistory(
    history: Omit<DecisionHistoryEntry, "id" | "changed_at">
  ): Promise<void> {
    const query = `
      INSERT INTO decision_history (decision_id, version, value, document_id, replaced_by, change_reason, changed_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
    `;

    await this.pool.query(query, [
      history.decisionId,
      history.version,
      history.value,
      history.documentId,
      history.replacedBy || null,
      history.changeReason || null,
    ]);
  }

  /**
   * Get decision history
   */
  async getDecisionHistory(decisionId: string): Promise<DecisionHistoryEntry[]> {
    const query = `
      SELECT * FROM decision_history
      WHERE decision_id = $1
      ORDER BY version DESC
    `;

    const result = await this.pool.query(query, [decisionId]);
    return result.rows;
  }

  /**
   * Store document embedding
   */
  async storeEmbedding(documentId: string, embedding: number[]): Promise<void> {
    const query = `
      INSERT INTO document_embeddings (document_id, embedding)
      VALUES ($1, $2)
      ON CONFLICT (document_id)
      DO UPDATE SET embedding = $2
    `;

    await this.pool.query(query, [documentId, embedding]);
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    await this.pool.end();
  }
}
