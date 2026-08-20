import { AcceleratorManifest } from "./types";

const SEMVER_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function validateAcceleratorManifest(manifest: AcceleratorManifest): void {
  if (!manifest.id?.trim()) throw new Error("Accelerator manifest requires a non-empty id");
  if (!manifest.name?.trim()) throw new Error(`Accelerator ${manifest.id} requires a name`);
  if (!manifest.description?.trim()) {
    throw new Error(`Accelerator ${manifest.id} requires a description`);
  }
  if (!SEMVER_PATTERN.test(manifest.version)) {
    throw new Error(`Accelerator ${manifest.id} has invalid semantic version: ${manifest.version}`);
  }
  if (!Array.isArray(manifest.tools_supported)) {
    throw new Error(`Accelerator ${manifest.id} requires a tools_supported array`);
  }
  if (manifest.type === "vertical" && !manifest.vertical?.trim()) {
    throw new Error(`Vertical accelerator ${manifest.id} requires a vertical`);
  }
  if (manifest.type === "role_view" && !manifest.roles_supported?.length) {
    throw new Error(`Role-view accelerator ${manifest.id} requires roles_supported`);
  }
}

export class AcceleratorRegistry {
  private manifests: Map<string, AcceleratorManifest> = new Map();

  /**
   * Register a new Accelerator Manifest
   */
  register(manifest: AcceleratorManifest) {
    validateAcceleratorManifest(manifest);
    if (this.manifests.has(manifest.id)) {
      throw new Error(`Accelerator manifest already registered: ${manifest.id}`);
    }
    this.manifests.set(manifest.id, manifest);
  }

  /**
   * Get a manifest by ID
   */
  get(id: string): AcceleratorManifest | undefined {
    return this.manifests.get(id);
  }

  /**
   * List all registered accelerators
   */
  list(): AcceleratorManifest[] {
    return Array.from(this.manifests.values());
  }

  /**
   * Filter by Vertical
   */
  listByVertical(vertical: string): AcceleratorManifest[] {
    return this.list().filter((m) => m.vertical === vertical);
  }

  /**
   * Filter by Role
   */
  listByRole(role: string): AcceleratorManifest[] {
    return this.list().filter((m) => m.roles_supported?.includes(role));
  }
}

// Global Singleton
export const registry = new AcceleratorRegistry();
