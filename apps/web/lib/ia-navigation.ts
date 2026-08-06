/**
 * Workbench Information Architecture & Spine Projection Map
 * Maps every navigation item to Spine domains, views, and Twin behavior
 * Updated: 2026-07-28
 */

export type NavigationLayer = 'personal' | 'communications' | 'knowledge' | 'work' | 'platform' | 'admin'

export interface NavigationItem {
  id: string
  label: string
  href: string
  layer: NavigationLayer
  icon: string
  description?: string
  spineDomains: string[]
  requiresAuth?: boolean
  badge?: 'beta' | 'new' | 'updated'
}

export interface NavigationGroup {
  layer: NavigationLayer
  label: string
  description: string
  items: NavigationItem[]
}

/**
 * PERSONAL LAYER
 * Scoped to user_id first, then workspace_id.
 * Answers: "What do I need to do right now?"
 */
export const personalLayer: NavigationGroup = {
  layer: 'personal',
  label: 'Personal',
  description: 'Your work, communications, and knowledge',
  items: [
    {
      id: 'home',
      label: 'Home',
      href: '/home',
      layer: 'personal',
      icon: 'Home',
      description: 'Operational command centre - daily brief assembled by Twin',
      spineDomains: ['Work', 'Communication', 'Signal', 'Memory'],
      requiresAuth: true,
    },
    {
      id: 'my-work',
      label: 'My Work',
      href: '/my-work',
      layer: 'personal',
      icon: 'CheckSquare',
      description: 'Everything assigned to you across all functions',
      spineDomains: ['Work'],
      requiresAuth: true,
    },
    {
      id: 'inbox',
      label: 'Inbox',
      href: '/inbox',
      layer: 'personal',
      icon: 'Mail',
      description: 'Unified communication intake from all channels',
      spineDomains: ['Communication', 'Work', 'Signal'],
      requiresAuth: true,
    },
    {
      id: 'tasks',
      label: 'Tasks',
      href: '/tasks',
      layer: 'personal',
      icon: 'ListTodo',
      description: 'All tasks across projects, departments, and entities',
      spineDomains: ['Work'],
      requiresAuth: true,
    },
    {
      id: 'queue',
      label: 'My Queue',
      href: '/queue',
      layer: 'personal',
      icon: 'Zap',
      description: 'Work routed to you by automation or Twin',
      spineDomains: ['Work', 'Governance'],
      requiresAuth: true,
    },
    {
      id: 'approvals',
      label: 'Approvals',
      href: '/approvals',
      layer: 'personal',
      icon: 'Check',
      description: 'Pending decisions requiring your sign-off',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      href: '/notifications',
      layer: 'personal',
      icon: 'Bell',
      description: 'Signals and system notifications',
      spineDomains: ['Signal'],
      requiresAuth: true,
    },
    {
      id: 'recent-work',
      label: 'Recent Work',
      href: '/recent-work',
      layer: 'personal',
      icon: 'Clock',
      description: 'Temporal navigation - where you left off',
      spineDomains: ['Memory', 'Work'],
      requiresAuth: true,
    },
    {
      id: 'favorites',
      label: 'Favorites',
      href: '/favorites',
      layer: 'personal',
      icon: 'Star',
      description: 'Your pinned entities and views',
      spineDomains: ['Memory'],
      requiresAuth: true,
    },
  ],
}

/**
 * COMMUNICATIONS LAYER
 * Channel-aware surfaces with Spine context attached to every item
 */
export const communicationsLayer: NavigationGroup = {
  layer: 'communications',
  label: 'Communications',
  description: 'Channels with Spine context',
  items: [
    {
      id: 'activity-feed',
      label: 'Activity Feed',
      href: '/activity-feed',
      layer: 'communications',
      icon: 'Zap',
      description: 'Real-time operational pulse across workspace',
      spineDomains: ['Signal', 'Work', 'Communication'],
      requiresAuth: true,
    },
    {
      id: 'email',
      label: 'Email',
      href: '/email',
      layer: 'communications',
      icon: 'Mail',
      description: 'Email rendered with Spine context',
      spineDomains: ['Communication'],
      requiresAuth: true,
    },
    {
      id: 'calendar',
      label: 'Calendar',
      href: '/calendar',
      layer: 'communications',
      icon: 'Calendar',
      description: 'Calendar with Spine context - linked to entities',
      spineDomains: ['Communication'],
      requiresAuth: true,
    },
    {
      id: 'meetings',
      label: 'Meetings',
      href: '/meetings',
      layer: 'communications',
      icon: 'Users',
      description: 'Meeting records with transcripts and outcomes',
      spineDomains: ['Communication', 'Knowledge'],
      requiresAuth: true,
    },
    {
      id: 'chat',
      label: 'Chat',
      href: '/chat',
      layer: 'communications',
      icon: 'MessageSquare',
      description: 'Chat with Spine context',
      spineDomains: ['Communication'],
      requiresAuth: true,
    },
    {
      id: 'calls',
      label: 'Calls',
      href: '/calls',
      layer: 'communications',
      icon: 'Phone',
      description: 'Call records with transcripts and sentiment',
      spineDomains: ['Communication'],
      requiresAuth: true,
    },
    {
      id: 'documents',
      label: 'Documents Shared',
      href: '/documents',
      layer: 'communications',
      icon: 'FileText',
      description: 'Shared documents across all connected sources',
      spineDomains: ['Knowledge'],
      requiresAuth: true,
    },
  ],
}

/**
 * PERSONAL KNOWLEDGE LAYER
 * User's personal Spine before promotion to organizational memory
 */
export const knowledgeLayer: NavigationGroup = {
  layer: 'knowledge',
  label: 'Knowledge',
  description: 'Personal and organizational knowledge',
  items: [
    {
      id: 'notes',
      label: 'Notes',
      href: '/notes',
      layer: 'knowledge',
      icon: 'BookOpen',
      description: 'Personal notes - unstructured capture',
      spineDomains: ['Knowledge', 'Memory'],
      requiresAuth: true,
    },
    {
      id: 'knowledge-base',
      label: 'Knowledge Base',
      href: '/knowledge-base',
      layer: 'knowledge',
      icon: 'Library',
      description: 'Organizational knowledge - articles, playbooks, policies',
      spineDomains: ['Knowledge'],
      requiresAuth: true,
    },
    {
      id: 'brainstorming',
      label: 'Brainstorming',
      href: '/brainstorming',
      layer: 'knowledge',
      icon: 'Lightbulb',
      description: 'Collaborative thinking sessions',
      spineDomains: ['Knowledge', 'Memory'],
      requiresAuth: true,
    },
    {
      id: 'activity-log',
      label: 'Activity Log',
      href: '/activity-log',
      layer: 'knowledge',
      icon: 'History',
      description: 'Your personal activity history',
      spineDomains: ['Memory'],
      requiresAuth: true,
    },
  ],
}

/**
 * WORK LAYER
 * Role-based departmental workbenches (routes by Role × Department × Industry)
 */
export const workLayer: NavigationGroup = {
  layer: 'work',
  label: 'Work',
  description: 'Departmental workbenches - role and department driven',
  items: [
    {
      id: 'workbench',
      label: 'Workbench',
      href: '/workbench',
      layer: 'work',
      icon: 'Grid',
      description: 'Your departmental workbench with views and KPIs',
      spineDomains: ['Work', 'Signal', 'Memory', 'Governance'],
      requiresAuth: true,
    },
  ],
}

/**
 * PLATFORM LAYER
 * Platform configuration and system operations
 * Sourced from apps/platform
 */
export const platformLayer: NavigationGroup = {
  layer: 'platform',
  label: 'Platform',
  description: 'Platform configuration and operations',
  items: [
    {
      id: 'integration-manager',
      label: 'Integrations',
      href: '/platform/integrations',
      layer: 'platform',
      icon: 'Plug',
      description: 'Manage connected integrations',
      spineDomains: ['Capability', 'Platform'],
      requiresAuth: true,
    },
    {
      id: 'connector-marketplace',
      label: 'Marketplace',
      href: '/platform/marketplace',
      layer: 'platform',
      icon: 'Store',
      description: 'Connector marketplace',
      spineDomains: ['Capability'],
      requiresAuth: true,
    },
    {
      id: 'agents',
      label: 'Agents',
      href: '/platform/agents',
      layer: 'platform',
      icon: 'Bot',
      description: 'AI agents and Twin management',
      spineDomains: ['Platform', 'Capability'],
      requiresAuth: true,
      badge: 'new',
    },
    {
      id: 'deployments',
      label: 'Deployments',
      href: '/platform/deployments',
      layer: 'platform',
      icon: 'Rocket',
      description: 'Deployment history and status',
      spineDomains: ['Platform'],
      requiresAuth: true,
      badge: 'new',
    },
    {
      id: 'capabilities',
      label: 'Capabilities',
      href: '/platform/capabilities',
      layer: 'platform',
      icon: 'Zap',
      description: 'Capability manager',
      spineDomains: ['Capability'],
      requiresAuth: true,
    },
    {
      id: 'mcp-pool',
      label: 'MCP Pool',
      href: '/platform/mcp',
      layer: 'platform',
      icon: 'Network',
      description: 'MCP servers and tools',
      spineDomains: ['Capability'],
      requiresAuth: true,
    },
    {
      id: 'ai-models',
      label: 'AI Models',
      href: '/platform/models',
      layer: 'platform',
      icon: 'Brain',
      description: 'AI model routing and providers',
      spineDomains: ['Platform'],
      requiresAuth: true,
    },
    {
      id: 'knowledge-management',
      label: 'Knowledge',
      href: '/platform/knowledge',
      layer: 'platform',
      icon: 'BookOpen',
      description: 'Knowledge management and embeddings',
      spineDomains: ['Knowledge'],
      requiresAuth: true,
    },
    {
      id: 'memory-continuity',
      label: 'Memory & Continuity',
      href: '/platform/memory',
      layer: 'platform',
      icon: 'Brain',
      description: 'Memory governance and continuity threads',
      spineDomains: ['Memory', 'Governance'],
      requiresAuth: true,
    },
    {
      id: 'automation',
      label: 'Automation',
      href: '/platform/automation',
      layer: 'platform',
      icon: 'Cog',
      description: 'Automation runs and playbooks',
      spineDomains: ['Work', 'Governance'],
      requiresAuth: true,
    },
    {
      id: 'pipelines',
      label: 'Pipelines',
      href: '/platform/pipelines',
      layer: 'platform',
      icon: 'Share2',
      description: 'Data pipelines and ETL',
      spineDomains: ['Platform'],
      requiresAuth: true,
    },
    {
      id: 'governance',
      label: 'Governance',
      href: '/platform/governance',
      layer: 'platform',
      icon: 'Lock',
      description: 'Policies and audit logs',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
    {
      id: 'observability',
      label: 'Observability',
      href: '/platform/observability',
      layer: 'platform',
      icon: 'Eye',
      description: 'System health and observability',
      spineDomains: ['Platform'],
      requiresAuth: true,
    },
  ],
}

/**
 * ADMINISTRATION LAYER
 * Tenant control plane - sourced from apps/platform
 */
export const administrationLayer: NavigationGroup = {
  layer: 'admin',
  label: 'Administration',
  description: 'Tenant control plane',
  items: [
    {
      id: 'organizations',
      label: 'Organizations',
      href: '/admin/organizations',
      layer: 'admin',
      icon: 'Building2',
      description: 'Manage organizations',
      spineDomains: ['Identity'],
      requiresAuth: true,
    },
    {
      id: 'users',
      label: 'Users',
      href: '/admin/users',
      layer: 'admin',
      icon: 'Users',
      description: 'User management',
      spineDomains: ['Identity'],
      requiresAuth: true,
    },
    {
      id: 'roles',
      label: 'Roles',
      href: '/admin/roles',
      layer: 'admin',
      icon: 'Shield',
      description: 'Role definitions and permissions',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
    {
      id: 'permissions',
      label: 'Permissions',
      href: '/admin/permissions',
      layer: 'admin',
      icon: 'Lock',
      description: 'Permission management',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
    {
      id: 'audit',
      label: 'Audit',
      href: '/admin/audit',
      layer: 'admin',
      icon: 'FileText',
      description: 'Audit logs and compliance',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
    {
      id: 'billing',
      label: 'Billing',
      href: '/admin/billing',
      layer: 'admin',
      icon: 'CreditCard',
      description: 'Billing and subscription management',
      spineDomains: ['Platform'],
      requiresAuth: true,
    },
    {
      id: 'api-keys',
      label: 'API Keys',
      href: '/admin/api-keys',
      layer: 'admin',
      icon: 'Key',
      description: 'API key management',
      spineDomains: ['Platform'],
      requiresAuth: true,
    },
    {
      id: 'security',
      label: 'Security',
      href: '/admin/security',
      layer: 'admin',
      icon: 'Shield',
      description: 'Security settings and credentials',
      spineDomains: ['Governance'],
      requiresAuth: true,
    },
  ],
}

/**
 * Complete navigation structure
 */
export const navigationStructure: NavigationGroup[] = [
  personalLayer,
  communicationsLayer,
  knowledgeLayer,
  workLayer,
  platformLayer,
  administrationLayer,
]

/**
 * Flat list of all navigation items for searching/routing
 */
export const allNavigationItems: NavigationItem[] = navigationStructure.flatMap((group) => group.items)

/**
 * Get items for a specific layer
 */
export function getLayerItems(layer: NavigationLayer): NavigationItem[] {
  return allNavigationItems.filter((item) => item.layer === layer)
}

/**
 * Get item by ID
 */
export function getNavigationItemById(id: string): NavigationItem | undefined {
  return allNavigationItems.find((item) => item.id === id)
}

/**
 * Get all items for a specific Spine domain
 */
export function getItemsBySpineDomain(domain: string): NavigationItem[] {
  return allNavigationItems.filter((item) => item.spineDomains.includes(domain))
}
