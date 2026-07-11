/**
 * Projection Surface API — L1 Workbench authority
 *
 * The workbench renders what the projection engine returns.
 * This module is the minimal V1 surface for recovery.
 */

export { projectionEngine, buildCacheKey } from "./compose";
export type {
  ComposeInput,
  ComposeOutput,
  ComposeSource,
  ComposeTile,
  ComposeAction,
} from "./compose";
export { buildNavFromProjection } from "./nav-builder";
export type { BuildNavOptions } from "./nav-builder";
