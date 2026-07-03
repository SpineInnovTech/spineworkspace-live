/**
 * AI Features Controller
 * 
 * Manages gradual feature rollout for AI capabilities.
 * Features are enabled one by one based on readiness and testing.
 * 
 * Phases:
 * 1. Chat Interface (foundational)
 * 2. Insight Generation (from metrics)
 * 3. Anomaly Detection (from trends)
 * 4. Recommendation Engine (actions)
 * 5. Predictive Analytics (forecasting)
 * 6. Automation Trigger (workflow)
 */

export type AIFeature = 
  | 'chat_interface'
  | 'insight_generation'
  | 'anomaly_detection'
  | 'recommendations'
  | 'predictive_analytics'
  | 'automation_trigger'

export interface AIFeatureConfig {
  enabled: boolean
  rolloutPercentage: number // 0-100
  description: string
  dependencies: AIFeature[]
  phase: number
}

/**
 * Feature configuration and rollout status
 * Updated as new features are validated and tested
 */
const FEATURE_CONFIG: Record<AIFeature, AIFeatureConfig> = {
  chat_interface: {
    enabled: true,
    rolloutPercentage: 100,
    description: 'Chat interface for conversational queries',
    dependencies: [],
    phase: 1,
  },
  insight_generation: {
    enabled: false,
    rolloutPercentage: 0,
    description: 'AI-generated insights from metrics data',
    dependencies: ['chat_interface'],
    phase: 2,
  },
  anomaly_detection: {
    enabled: false,
    rolloutPercentage: 0,
    description: 'Detect unusual patterns in data trends',
    dependencies: ['chat_interface', 'insight_generation'],
    phase: 3,
  },
  recommendations: {
    enabled: false,
    rolloutPercentage: 0,
    description: 'Recommend actions based on data context',
    dependencies: ['chat_interface', 'insight_generation'],
    phase: 4,
  },
  predictive_analytics: {
    enabled: false,
    rolloutPercentage: 0,
    description: 'Forecast future metrics and outcomes',
    dependencies: ['chat_interface', 'insight_generation', 'anomaly_detection'],
    phase: 5,
  },
  automation_trigger: {
    enabled: false,
    rolloutPercentage: 0,
    description: 'Automatically trigger workflows from insights',
    dependencies: ['recommendations', 'predictive_analytics'],
    phase: 6,
  },
}

/**
 * Check if a feature is enabled for current user
 */
export function isFeatureEnabled(feature: AIFeature, userId?: string): boolean {
  const config = FEATURE_CONFIG[feature]

  if (!config.enabled) {
    return false
  }

  // If at 100%, always enabled
  if (config.rolloutPercentage === 100) {
    return true
  }

  // If at 0%, never enabled
  if (config.rolloutPercentage === 0) {
    return false
  }

  // Percentage-based rollout using userId hash
  if (userId) {
    const hash = hashUserId(userId)
    return (hash % 100) < config.rolloutPercentage
  }

  return false
}

/**
 * Check if all dependencies are met for a feature
 */
export function areDependenciesMet(feature: AIFeature, userId?: string): boolean {
  const config = FEATURE_CONFIG[feature]

  return config.dependencies.every(dep =>
    isFeatureEnabled(dep, userId)
  )
}

/**
 * Get all enabled features for user
 */
export function getEnabledFeatures(userId?: string): AIFeature[] {
  return (Object.keys(FEATURE_CONFIG) as AIFeature[]).filter(feature =>
    isFeatureEnabled(feature, userId) && areDependenciesMet(feature, userId)
  )
}

/**
 * Get feature status with all details
 */
export function getFeatureStatus(feature: AIFeature, userId?: string) {
  const config = FEATURE_CONFIG[feature]
  const isEnabled = isFeatureEnabled(feature, userId)
  const dependenciesMet = areDependenciesMet(feature, userId)

  return {
    feature,
    isEnabled,
    dependenciesMet,
    config,
    reason: isEnabled
      ? 'Enabled'
      : !config.enabled
      ? 'Not yet released'
      : config.rolloutPercentage === 0
      ? 'Awaiting rollout'
      : 'User not selected for rollout',
  }
}

/**
 * Hash userId to deterministic number for rollout percentage
 */
function hashUserId(userId: string): number {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

/**
 * Admin function: Update feature configuration
 * Used by admins to enable/disable features or adjust rollout
 */
export function updateFeatureConfig(
  feature: AIFeature,
  updates: Partial<AIFeatureConfig>
) {
  FEATURE_CONFIG[feature] = {
    ...FEATURE_CONFIG[feature],
    ...updates,
  }

  console.log(`[ai-features] Updated ${feature}:`, FEATURE_CONFIG[feature])
}

/**
 * Get rollout dashboard data
 */
export function getRolloutStatus() {
  return Object.entries(FEATURE_CONFIG).map(([feature, config]) => ({
    feature,
    phase: config.phase,
    enabled: config.enabled,
    rolloutPercentage: config.rolloutPercentage,
    description: config.description,
    dependencies: config.dependencies,
  }))
}
