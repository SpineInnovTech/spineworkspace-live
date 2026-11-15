/**
 * Memory Preservation System
 * Tracks evolutionary memory of documents and decisions
 * Preserves history while allowing key decisions to replace/enhance old ones
 */

import { DocumentRepository } from "../database/repositories";

interface DecisionReplacement {
  decisionKey: string;
  oldVersion: number;
  newVersion: number;
}

interface EvolutionRecord {
  documentId: string;
  previousVersionId?: string;
  changeType: "enhancement" | "replacement" | "new" | "duplicate";
  changeSummary: string;
  similarityScore?: number;
  changedAt: Date;
}

interface DecisionHistory {
  decisionKey: string;
  currentValue: string;
  version: number;
  history: Array<{
    version: number;
    value: string;
    documentId: string;
    changedAt: Date;
    changeReason?: string;
  }>;
}

export class MemoryPreservation {
  private documentRepo: DocumentRepository;

  constructor() {
    this.documentRepo = new DocumentRepository();
  }

  /**
   * Track evolution of a document
   */
  async trackEvolution(
    documentId: string,
    previousVersionId?: string,
    changeType: "enhancement" | "replacement" | "new" | "duplicate" = "new",
    changeSummary: string = "",
    similarityScore?: number
  ): Promise<void> {
    await this.documentRepo.createEvolution({
      documentId,
      previousVersionId,
      changeType,
      changeSummary,
      similarityScore,
      changedAt: new Date(),
    });
  }

  /**
   * Check if content contains decision replacements
   */
  async checkDecisionReplacement(content: string): Promise<DecisionReplacement | null> {
    // Extract decision keys from content
    const decisionKeys = this.extractDecisionKeys(content);

    for (const key of decisionKeys) {
      const existingDecision = await this.documentRepo.findActiveDecision(key);

      if (existingDecision) {
        // Compare with existing decision
        const isReplacement = this.isDecisionReplacement(content, existingDecision.current_value);

        if (isReplacement) {
          return {
            decisionKey: key,
            oldVersion: existingDecision.version,
            newVersion: existingDecision.version + 1,
          };
        }
      }
    }

    return null;
  }

  /**
   * Update a decision with new value
   */
  async updateDecision(
    decisionKey: string,
    newValue: string,
    documentId: string,
    oldVersion: number
  ): Promise<void> {
    // Archive old version
    const existingDecision = await this.documentRepo.findActiveDecision(decisionKey);

    if (existingDecision) {
      await this.documentRepo.createDecisionHistory({
        decisionId: existingDecision.id,
        version: oldVersion,
        value: existingDecision.current_value,
        documentId: existingDecision.document_id,
        changeReason: "Replaced by new decision",
      });
    }

    // Update or create decision
    await this.documentRepo.upsertDecision({
      decisionKey,
      currentValue: newValue,
      documentId,
      version: oldVersion + 1,
      lastUpdatedAt: new Date(),
    });
  }

  /**
   * Extract decisions from content
   */
  async extractDecisions(content: string, documentId: string): Promise<void> {
    const decisionKeys = this.extractDecisionKeys(content);

    for (const key of decisionKeys) {
      const existingDecision = await this.documentRepo.findActiveDecision(key);

      if (!existingDecision) {
        // New decision
        await this.documentRepo.createDecision({
          decisionKey: key,
          currentValue: this.extractDecisionValue(content, key),
          documentId,
          version: 1,
        });
      }
    }
  }

  /**
   * Get evolution history for a document
   */
  async getEvolutionHistory(documentId: string): Promise<EvolutionRecord[]> {
    return this.documentRepo.getEvolutionHistory(documentId);
  }

  /**
   * Get decision history
   */
  async getDecisionHistory(decisionKey: string): Promise<DecisionHistory | null> {
    const decision = await this.documentRepo.findActiveDecision(decisionKey);

    if (!decision) {
      return null;
    }

    const history = await this.documentRepo.getDecisionHistory(decision.id);

    return {
      decisionKey: decision.decision_key,
      currentValue: decision.current_value,
      version: decision.version,
      history: history.map((h) => ({
        version: h.version,
        value: h.value,
        documentId: h.document_id,
        changedAt: h.changed_at,
        changeReason: h.change_reason,
      })),
    };
  }

  /**
   * Extract decision keys from content
   * Looks for patterns like: "Decision: X", "Key Decision: X", etc.
   */
  private extractDecisionKeys(content: string): string[] {
    const keys: string[] = [];

    // Pattern 1: Decision: [key]
    const decisionPattern = /Decision:\s*([^\n]+)/gi;
    let match;
    while ((match = decisionPattern.exec(content)) !== null) {
      keys.push(match[1].trim());
    }

    // Pattern 2: Key decision: [key]
    const keyDecisionPattern = /Key decision:\s*([^\n]+)/gi;
    while ((match = keyDecisionPattern.exec(content)) !== null) {
      keys.push(match[1].trim());
    }

    // Pattern 3: Architecture decision: [key]
    const archDecisionPattern = /Architecture decision:\s*([^\n]+)/gi;
    while ((match = archDecisionPattern.exec(content)) !== null) {
      keys.push(match[1].trim());
    }

    return [...new Set(keys)]; // Remove duplicates
  }

  /**
   * Extract decision value for a given key
   */
  private extractDecisionValue(content: string, key: string): string {
    // Find the decision and extract the following paragraph
    const patterns = [
      new RegExp(
        `Decision:\\s*${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\n([^\\n]+)`,
        "gi"
      ),
      new RegExp(
        `Key decision:\\s*${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\n([^\\n]+)`,
        "gi"
      ),
    ];

    for (const pattern of patterns) {
      const match = pattern.exec(content);
      if (match) {
        return match[1].trim();
      }
    }

    return "";
  }

  /**
   * Check if content is a replacement for existing decision
   */
  private isDecisionReplacement(newContent: string, oldValue: string): boolean {
    // Simple check: if the new content contradicts or significantly changes the old value
    const newWords = newContent.toLowerCase().split(/\s+/);
    const oldWords = oldValue.toLowerCase().split(/\s+/);

    // Check for contradiction words
    const contradictionWords = ["not", "never", "however", "but", "although", "instead", "rather"];
    const hasContradiction = contradictionWords.some((word) => newWords.includes(word));

    // Check if key terms changed significantly
    const newKeyTerms = newWords.filter((word) => word.length > 5);
    const oldKeyTerms = oldWords.filter((word) => word.length > 5);

    const commonTerms = newKeyTerms.filter((term) => oldKeyTerms.includes(term));
    const similarity = commonTerms.length / Math.max(newKeyTerms.length, oldKeyTerms.length);

    // If low similarity and has contradiction, it's likely a replacement
    return similarity < 0.5 && hasContradiction;
  }
}
