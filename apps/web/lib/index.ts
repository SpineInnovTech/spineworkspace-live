/**
 * IntegrateWise Frontend Core
 * 
 * Every frontend gets exactly three things:
 * 
 * 1. Projection Manifest
 *    - What can this frontend do?
 *    - Navigation, widgets, commands, capabilities
 * 
 * 2. Gateway SDK
 *    - How does it talk to the backend?
 *    - Entity, Memory, Twin, Signals, Insights, etc.
 * 
 * 3. Design System
 *    - How does it look and feel?
 *    - Typography, spacing, components, interactions
 */

// Export Projection Manifest
export {
  type ProjectionManifest,
  type NavigationItem,
  type WidgetDefinition,
  type CommandDefinition,
  CUSTOMER_SUCCESS_PROJECTION,
  EXECUTIVE_PROJECTION,
  DEVELOPER_PROJECTION,
  getProjectionForUser,
  getAllProjections,
} from './projection-manifest'

// Export Gateway SDK
export {
  GatewaySDK,
  initializeGateway,
  getGateway,
  type GatewayConfig,
} from './gateway-sdk'

// Export Design System
export {
  designSystem,
  typography,
  spacing,
  colors,
  components,
  interactions,
  hierarchy,
  layout,
  shadows,
  breakpoints,
} from './design-system'

/**
 * Quick reference:
 * 
 * Use projections to define UI structure:
 *   import { CUSTOMER_SUCCESS_PROJECTION } from '@/lib'
 * 
 * Use Gateway SDK to talk to backend:
 *   import { getGateway } from '@/lib'
 *   const gateway = getGateway()
 *   const entity = await gateway.getEntity('entity-123')
 * 
 * Use Design System for styling:
 *   import { designSystem, hierarchy } from '@/lib'
 *   className={`text-${hierarchy.l1.fontSize}`}
 */
