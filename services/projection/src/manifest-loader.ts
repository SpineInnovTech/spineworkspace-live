/**
 * Projection Manifest Loader
 *
 * Loads projection manifests from the filesystem at startup.
 * Manifests define the entities, memories, relationships, filters, and sort orders
 * for each departmental workbench projection.
 */

import * as fs from "fs";
import * as path from "path";
import type { ProjectionManifest } from "@integratewise/workbench-config";

export class ProjectionManifestLoader {
  private manifests = new Map<string, ProjectionManifest>();
  private loaded = false;

  constructor(
    private readonly manifestDir: string = "/var/www/projections"
  ) {}

  /**
   * Load all projection manifests from the manifest directory.
   * Called at service startup.
   */
  loadAll(): void {
    if (this.loaded) return;

    if (!fs.existsSync(this.manifestDir)) {
      console.warn(`[ProjectionManifestLoader] Manifest directory not found: ${this.manifestDir}`);
      return;
    }

    const files = fs.readdirSync(this.manifestDir)
      .filter(f => f.startsWith('projection-') && f.endsWith('.json'));

    for (const file of files) {
      try {
        const filePath = path.join(this.manifestDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const manifest = JSON.parse(content) as ProjectionManifest;
        this.manifests.set(manifest.projection_name, manifest);
        console.log(`[ProjectionManifestLoader] Loaded manifest: ${manifest.projection_name}`);
      } catch (err) {
        console.error(`[ProjectionManifestLoader] Failed to load ${file}:`, err);
      }
    }

    this.loaded = true;
    console.log(`[ProjectionManifestLoader] Loaded ${this.manifests.size} projection manifests`);
  }

  /**
   * Get a projection manifest by its projection_name.
   */
  getManifest(projectionId: string): ProjectionManifest | undefined {
    if (!this.loaded) this.loadAll();
    return this.manifests.get(projectionId);
  }

  /**
   * Get all loaded manifests.
   */
  getAllManifests(): ProjectionManifest[] {
    if (!this.loaded) this.loadAll();
    return Array.from(this.manifests.values());
  }

  /**
   * Get manifest for a specific department slug.
   */
  getManifestForDepartment(departmentSlug: string): ProjectionManifest | undefined {
    // Map department slug to projection name
    const projectionName = this.departmentSlugToProjectionName(departmentSlug);
    if (projectionName) {
      return this.getManifest(projectionName);
    }
    return undefined;
  }

  /**
   * Map department slug to projection manifest name.
   */
  private departmentSlugToProjectionName(slug: string): string | undefined {
    const map: Record<string, string> = {
      'account-success': 'projection-account-success',
      'technical-account-success': 'projection-technical-account-success',
      'sales': 'projection-sales',
      'marketing': 'projection-marketing',
      'content': 'projection-content',
      'service': 'projection-service',
      'support': 'projection-support',
      'productengineering': 'projection-product-engineering',
      'businessops': 'projection-business-operations',
      'finance-revops': 'projection-finance-revops',
      'founderops': 'projection-founder-ops',
      'ops': 'projection-operations',
      'humanresources': 'projection-human-resources',
      'legal': 'projection-legal',
      'personal': 'projection-personal',
    };
    return map[slug];
  }
}

export const projectionManifestLoader = new ProjectionManifestLoader();