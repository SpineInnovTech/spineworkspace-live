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
   */
  async loadProjection<T>(context: ProjectionContext): Promise<T> {
    const facade = this.facades.get(context.projection_type)

    if (!facade) {
      throw new Error(
        `Unknown projection type: ${context.projection_type}. ` +
        `Available: ${Array.from(this.facades.keys()).join(', ')}`
      )
    }

    // Execute facade
    const projection = await facade.buildProjection(context)

    // TODO: Apply caching if appropriate
    // TODO: Apply rate limiting

    return projection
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
