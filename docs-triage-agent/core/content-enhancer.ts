/**
 * Content Enhancer
 * Intelligently enhances existing documents with new content
 */

import { DocumentRepository } from "../database/repositories";

interface EnhancementOpportunity {
  documentId: string;
  score: number;
  summary: string;
  changes: string[];
}

interface EnhancementResult {
  documentId: string;
  originalContent: string;
  enhancedContent: string;
  changes: string[];
}

export class ContentEnhancer {
  private documentRepo: DocumentRepository;
  private threshold: number;

  constructor(threshold: number = 0.85) {
    this.threshold = threshold;
    this.documentRepo = new DocumentRepository();
  }

  /**
   * Find enhancement opportunities by comparing new content with existing docs
   */
  async findEnhancementOpportunity(
    newContent: string,
    similarDocs: Array<{ documentId: string; score: number; title: string }>
  ): Promise<EnhancementOpportunity | null> {
    for (const similarDoc of similarDocs) {
      if (similarDoc.score >= this.threshold && similarDoc.score < 0.95) {
        // This is a candidate for enhancement (similar but not duplicate)
        const existingDoc = await this.documentRepo.findById(similarDoc.documentId);

        if (existingDoc) {
          const analysis = this.analyzeEnhancementPotential(newContent, existingDoc.content);

          if (analysis.hasEnhancementOpportunity) {
            return {
              documentId: similarDoc.documentId,
              score: similarDoc.score,
              summary: analysis.summary,
              changes: analysis.changes,
            };
          }
        }
      }
    }

    return null;
  }

  /**
   * Enhance an existing document with new content
   */
  async enhance(documentId: string, newContent: string): Promise<EnhancementResult> {
    const existingDoc = await this.documentRepo.findById(documentId);

    if (!existingDoc) {
      throw new Error(`Document ${documentId} not found`);
    }

    const analysis = this.analyzeEnhancementPotential(newContent, existingDoc.content);
    const enhancedContent = this.mergeContent(existingDoc.content, newContent, analysis);

    // Update the document
    const updatedDoc = await this.documentRepo.update(documentId, {
      content: enhancedContent,
      updated_at: new Date(),
    });

    return {
      documentId: updatedDoc.id,
      originalContent: existingDoc.content,
      enhancedContent: enhancedContent,
      changes: analysis.changes,
    };
  }

  /**
   * Analyze if new content can enhance existing content
   */
  private analyzeEnhancementPotential(
    newContent: string,
    existingContent: string
  ): {
    hasEnhancementOpportunity: boolean;
    summary: string;
    changes: string[];
  } {
    const changes: string[] = [];

    // Extract sections from both contents
    const newSections = this.extractSections(newContent);
    const existingSections = this.extractSections(existingContent);

    // Find new sections that don't exist in existing content
    const newSectionsToAdd = newSections.filter(
      (newSection) =>
        !existingSections.some((existingSection) =>
          this.sectionsSimilar(newSection, existingSection)
        )
    );

    // Find sections that can be enhanced
    const enhancedSections = newSections.filter((newSection) => {
      const similarExisting = existingSections.find(
        (existingSection) =>
          this.sectionsSimilar(newSection, existingSection) &&
          !this.sectionsEqual(newSection, existingSection)
      );
      return similarExisting !== undefined;
    });

    if (newSectionsToAdd.length === 0 && enhancedSections.length === 0) {
      return {
        hasEnhancementOpportunity: false,
        summary: "No enhancement opportunities found",
        changes: [],
      };
    }

    if (newSectionsToAdd.length > 0) {
      changes.push(`Add ${newSectionsToAdd.length} new section(s)`);
    }

    if (enhancedSections.length > 0) {
      changes.push(`Enhance ${enhancedSections.length} existing section(s)`);
    }

    return {
      hasEnhancementOpportunity: true,
      summary: `Can enhance with ${newSectionsToAdd.length} new sections and ${enhancedSections.length} enhanced sections`,
      changes,
    };
  }

  /**
   * Merge existing content with new content
   */
  private mergeContent(
    existingContent: string,
    newContent: string,
    analysis: { changes: string[] }
  ): string {
    const existingSections = this.extractSections(existingContent);
    const newSections = this.extractSections(newContent);

    let mergedContent = existingContent;

    // Add new sections
    newSections.forEach((newSection) => {
      const exists = existingSections.some((existingSection) =>
        this.sectionsSimilar(newSection, existingSection)
      );

      if (!exists) {
        mergedContent += `\n\n${newSection}`;
      }
    });

    // Enhance existing sections
    newSections.forEach((newSection) => {
      const similarExisting = existingSections.find((existingSection) =>
        this.sectionsSimilar(newSection, existingSection)
      );

      if (similarExisting && !this.sectionsEqual(newSection, similarExisting)) {
        // Replace the existing section with the enhanced version
        mergedContent = mergedContent.replace(similarExisting, newSection);
      }
    });

    return mergedContent;
  }

  /**
   * Extract sections from content (simplified - in production use proper Markdown parsing)
   */
  private extractSections(content: string): string[] {
    // Split by headers (##, ###)
    const sections = content.split(/\n(?=#{1,3}\s)/);
    return sections.filter((section) => section.trim().length > 0);
  }

  /**
   * Check if two sections are similar
   */
  private sectionsSimilar(section1: string, section2: string): boolean {
    const words1 = section1.toLowerCase().split(/\s+/);
    const words2 = section2.toLowerCase().split(/\s+/);

    const intersection = words1.filter((word) => words2.includes(word));
    const union = [...new Set([...words1, ...words2])];

    const similarity = intersection.length / union.length;
    return similarity > 0.5;
  }

  /**
   * Check if two sections are equal
   */
  private sectionsEqual(section1: string, section2: string): boolean {
    return section1.trim() === section2.trim();
  }
}
