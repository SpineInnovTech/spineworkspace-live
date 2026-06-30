/**
 * Projection Facade Registry
 * ==========================
 * 
 * Central registry that routes projection requests to their respective facades.
 * Each projection type (Workspace, CustomerSuccess, Executive, etc.) has a facade
 * that knows how to compose capabilities into that specific data shape.
 * 
 * The registry is the glue between:
 *   Frontend → Request projection type
 *   Registry → Route to correct facade
 *   Facade → Assemble capabilities
 *   Response → Send DTO to frontend
 */

import { IProjectionFacade, ProjectionContext } from '../types'
import WorkspaceFacade, { WorkspaceProjection } from './workspace-facade'
import { GatingIntegration } from '../gating/gating-integration'

/**
 * Register all available projection facades
 * Add new facades here as you build them
 */
export class FacadeRegistry {
  private facades: Map<string, IProjectionFacade<any>>

  constructor() {
    this.facades = new Map()
    this.registerFacades()
  }

  private registerFacades() {
    // Tier 1: Workspace (Operational Hub)
    this.facades.set('workspace', new WorkspaceFacade())

    // TODO: Tier 2 Facades
    // this.facades.set('customer-success', new CustomerSuccessFacade())
    // this.facades.set('executive', new ExecutiveFacade())
    // this.facades.set('developer', new DeveloperFacade())
    // this.facades.set('brainstorm', new BrainstormFacade())
    
    // Tier 3: Twin (Full Platform)
    // this.facades.set('twin', new TwinFacade())
  }

  /**
   * Load and execute a projection
   * Entry point for all projection requests
   * 
   * Flow:
   * 1. Route to correct facade
   * 2. Facade assembles capabilities
   * 3. GatingIntegration applies context-based rules
   * 4. Return gated projection to frontend
   * 
   * Per Platform Thesis §3: Frontend receives only what it's entitled to see
   */
  async loadProjection<T>(context: ProjectionContext): Promise<T> {
    const facade = this.facades.get(context.projection_type)

    if (!facade) {
      throw new Error(
        `Unknown projection type: ${context.projection_type}. ` +
        `Available: ${Array.from(this.facades.keys()).join(', ')}`
      )
    }

    try {
      // 1. Execute facade to assemble capabilities
      const projection = await facade.buildProjection(context)

      // 2. Apply context-based gating (role, tier, device, permissions)
      const gatedProjection = await GatingIntegration.gateProjection(projection, context)

      // TODO: Apply caching if appropriate
      // TODO: Apply rate limiting
      // TODO: Emit audit event

      return gatedProjection as T
    } catch (error) {
      console.error('[v0] Error in loadProjection:', error)
      throw error
    }
  }

  /**
   * List all available projections
   */
  getAvailableProjections(): string[] {
    return Array.from(this.facades.keys())
  }

  /**
   * Check if a projection is available
   */
  hasProjection(type: string): boolean {
    return this.facades.has(type)
  }

  /**
   * Register a new facade dynamically
   */
  registerFacade<T>(type: string, facade: IProjectionFacade<T>) {
    this.facades.set(type, facade)
  }

  /**
   * Unregister a facade
   */
  unregisterFacade(type: string): boolean {
    return this.facades.delete(type)
  }
}

export default FacadeRegistry
