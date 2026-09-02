/**
 * Duplicate Detector
 * Uses vector embeddings and similarity thresholds to detect duplicate content
 */

import { DocumentRepository } from '../database/repositories';

interface SimilarDocument {
  documentId: string;
  score: number;
  title: string;
}

export class DuplicateDetector {
  private documentRepo: DocumentRepository;
  private threshold: number;

  constructor(threshold: number = 0.95) {
    this.threshold = threshold;
    this.documentRepo = new DocumentRepository();
  }

  /**
   * Find similar documents using vector similarity search
   */
  async findSimilar(content: string, limit: number = 5): Promise<SimilarDocument[]> {
    // Generate embedding for the content
    const embedding = await this.generateEmbedding(content);

    // Search for similar documents in the database
    const similarDocs = await this.documentRepo.findSimilarByEmbedding(
      embedding,
      this.threshold,
      limit
    );

    return similarDocs.map(doc => ({
      documentId: doc.id,
      score: doc.similarity,
      title: doc.title
    }));
  }

  /**
   * Check if content is a near-duplicate of existing content
   */
  async isDuplicate(content: string): Promise<boolean> {
    const similarDocs = await this.findSimilar(content, 1);
    return similarDocs.length > 0 && similarDocs[0].score >= this.threshold;
  }

  /**
   * Generate embedding for content
   * Uses OpenAI embeddings or similar service
   */
  private async generateEmbedding(content: string): Promise<number[]> {
    // For now, return a placeholder
    // In production, this would call OpenAI's embedding API
    // const response = await openai.embeddings.create({
    //   model: "text-embedding-3-small",
    //   input: content
    // });
    // return response.data[0].embedding;
    
    // Placeholder: simple hash-based embedding
    return this.simpleEmbedding(content);
  }

  /**
   * Simple embedding for testing (replace with real embeddings in production)
   */
  private simpleEmbedding(content: string): number[] {
    const embedding = new Array(1536).fill(0);
    const words = content.toLowerCase().split(/\s+/);
    
    words.forEach((word, index) => {
      const hash = this.hashWord(word);
      embedding[index % 1536] = (hash % 1000) / 1000;
    });

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
  }

  /**
   * Simple word hash for testing
   */
  private hashWord(word: string): number {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  private cosineSimilarity(embedding1: number[], embedding2: number[]): number {
    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same length');
    }

    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      magnitude1 += embedding1[i] * embedding1[i];
      magnitude2 += embedding2[i] * embedding2[i];
    }

    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);

    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }

    return dotProduct / (magnitude1 * magnitude2);
  }
}
