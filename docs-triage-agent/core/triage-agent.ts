/**
 * Document Triage Agent
 * Intelligently processes documentation: detects duplicates, enhances content, preserves evolutionary memory
 */

import { DuplicateDetector } from "./duplicate-detector";
import { ContentEnhancer } from "./content-enhancer";
import { MemoryPreservation } from "./memory-preservation";
import { DocumentRepository } from "../database/repositories";

// Polyfill Buffer for Node.js environment
if (typeof Buffer === "undefined") {
  global.Buffer = require("buffer").Buffer;
}

interface TriageConfig {
  similarityThreshold: number;
  enhancementThreshold: number;
  sources: {
    wip: "spineworkspace-live";
    production: "spineworkspace-docs-wiki";
    staging: "spineworkspace-staging";
  };
}

interface DocumentInput {
  title: string;
  content: string;
  sourceRepo: string;
  sourcePath: string;
}

interface TriageResult {
  action: "duplicate" | "enhance" | "new" | "replace";
  documentId?: string;
  duplicateOf?: string;
  enhancementOf?: string;
  similarityScore?: number;
  changes: string[];
}

export class DocumentTriageAgent {
  private duplicateDetector: DuplicateDetector;
  private contentEnhancer: ContentEnhancer;
  private memoryPreservation: MemoryPreservation;
  private documentRepo: DocumentRepository;
  private config: TriageConfig;

  constructor(config: TriageConfig) {
    this.config = config;
    this.duplicateDetector = new DuplicateDetector(config.similarityThreshold);
    this.contentEnhancer = new ContentEnhancer(config.enhancementThreshold);
    this.memoryPreservation = new MemoryPreservation();
    this.documentRepo = new DocumentRepository();
  }

  /**
   * Main triage workflow
   */
  async triage(document: DocumentInput): Promise<TriageResult> {
    // Step 1: Generate content hash
    const contentHash = this.generateHash(document.content);

    // Step 2: Check for exact duplicates
    const exactDuplicate = await this.documentRepo.findByHash(contentHash);
    if (exactDuplicate) {
      return {
        action: "duplicate",
        duplicateOf: exactDuplicate.id,
        similarityScore: 1.0,
        changes: ["Exact duplicate detected"],
      };
    }

    // Step 3: Check for semantic duplicates
    const similarDocs = await this.duplicateDetector.findSimilar(document.content);
    if (similarDocs.length > 0 && similarDocs[0].score >= this.config.similarityThreshold) {
      return {
        action: "duplicate",
        duplicateOf: similarDocs[0].documentId,
        similarityScore: similarDocs[0].score,
        changes: [`Semantic duplicate (${(similarDocs[0].score * 100).toFixed(1)}% similarity)`],
      };
    }

    // Step 4: Analyze for enhancement opportunities
    const enhancementOpportunity = await this.contentEnhancer.findEnhancementOpportunity(
      document.content,
      similarDocs
    );

    if (
      enhancementOpportunity &&
      enhancementOpportunity.score >= this.config.enhancementThreshold
    ) {
      // Step 5: Enhance existing document
      const enhancedDoc = await this.contentEnhancer.enhance(
        enhancementOpportunity.documentId,
        document.content
      );

      // Track evolution
      await this.memoryPreservation.trackEvolution(
        enhancedDoc.id,
        enhancementOpportunity.documentId,
        "enhancement",
        enhancementOpportunity.summary
      );

      return {
        action: "enhance",
        documentId: enhancedDoc.id,
        enhancementOf: enhancementOpportunity.documentId,
        similarityScore: enhancementOpportunity.score,
        changes: enhancementOpportunity.changes,
      };
    }

    // Step 6: Check for decision replacement
    const decisionReplacement = await this.memoryPreservation.checkDecisionReplacement(
      document.content
    );
    if (decisionReplacement) {
      const newDoc = await this.documentRepo.create({
        ...document,
        contentHash,
        isDuplicate: false,
        decisionVersion: decisionReplacement.newVersion,
      });

      // Track decision evolution
      await this.memoryPreservation.updateDecision(
        decisionReplacement.decisionKey,
        document.content,
        newDoc.id,
        decisionReplacement.oldVersion
      );

      return {
        action: "replace",
        documentId: newDoc.id,
        changes: [`Replaced decision: ${decisionReplacement.decisionKey}`],
      };
    }

    // Step 7: Create new document
    const newDoc = await this.documentRepo.create({
      ...document,
      contentHash,
      isDuplicate: false,
      decisionVersion: 1,
    });

    // Extract and track new decisions
    await this.memoryPreservation.extractDecisions(document.content, newDoc.id);

    return {
      action: "new",
      documentId: newDoc.id,
      changes: ["New document created"],
    };
  }

  /**
   * Batch triage multiple documents
   */
  async batchTriage(documents: DocumentInput[]): Promise<TriageResult[]> {
    const results: TriageResult[] = [];

    for (const doc of documents) {
      const result = await this.triage(doc);
      results.push(result);
    }

    return results;
  }

  /**
   * Generate content hash for deduplication
   */
  private generateHash(content: string): string {
    // Simple hash for now - can be upgraded to crypto hash
    return Buffer.from(content).toString("base64").substring(0, 32);
  }

  /**
   * Get evolution history for a document
   */
  async getEvolutionHistory(documentId: string) {
    return this.memoryPreservation.getEvolutionHistory(documentId);
  }

  /**
   * Get decision history
   */
  async getDecisionHistory(decisionKey: string) {
    return this.memoryPreservation.getDecisionHistory(decisionKey);
  }
}
