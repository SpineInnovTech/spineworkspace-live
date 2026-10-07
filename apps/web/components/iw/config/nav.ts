import {
  Activity,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Brain,
  Building2,
  Cable,
  Calendar,
  CheckSquare,
  CircleDollarSign,
  Clock,
  CreditCard,
  Database,
  Eye,
  FileText,
  GitBranch,
  Home,
  Inbox,
  KeyRound,
  Landmark,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Plug,
  ScrollText,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Settings,
  UserCog,
  Users,
  Video,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
export type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  badge?: string
}

export type NavSection = {
  id: string
  label: string | null
  items: NavItem[]
}

/** Administration surfaces nested under Platform in the IW shell. */
export const ADMINISTRATION_NAV_ITEMS: NavItem[] = [
  { id: 'organizations', label: 'Organizations', icon: Building2 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'roles', label: 'Roles', icon: UserCog },
  { id: 'permissions', label: 'Permissions', icon: Lock },
  { id: 'audit', label: 'Audit', icon: ScrollText },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'deployments', label: 'Deployments', icon: Layers },
  { id: 'api-keys', label: 'API Keys', icon: KeyRound },
  { id: 'security', label: 'Security', icon: Shield },
]

/** Platform surfaces (matches `WORKBENCH_SHELL` platform group — not Administration). */
export const PLATFORM_NAV_ITEMS: NavItem[] = [
  { id: 'integration-manager', label: 'Integration Manager', icon: Plug },
  { id: 'connector-marketplace', label: 'Connector Marketplace', icon: Store },
  { id: 'capability-manager', label: 'Capability Manager', icon: Boxes },
  { id: 'mcp-pool', label: 'MCP Pool', icon: Cable },
  { id: 'ai-models', label: 'AI Models', icon: Sparkles },
  { id: 'knowledge', label: 'Knowledge', icon: Database },
  { id: 'memory-continuity', label: 'Memory & Continuity', icon: Brain },
  { id: 'automation', label: 'Automation', icon: Zap },
  { id: 'pipelines', label: 'Pipelines', icon: GitBranch },
  { id: 'governance', label: 'Governance', icon: Landmark },
  { id: 'observability', label: 'Observability', icon: Eye },
]

/** Administration + workspace controls (separate shell group, same on every host). */
export const ADMINISTRATION_SHELL_NAV_ITEMS: NavItem[] = [
  ...ADMINISTRATION_NAV_ITEMS,
  { id: 'admin', label: 'Admin', icon: Settings },
  { id: 'paywall', label: 'Paywall', icon: CircleDollarSign },
]

const MY_WORK_NAV_ITEMS: NavItem[] = [
  { id: 'inbox', label: 'Inbox', icon: Inbox, badge: '12' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: '8' },
  { id: 'my-queue', label: 'My Queue', icon: ListChecks },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck, badge: '4' },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'recent-work', label: 'Recent Work', icon: Clock },
  { id: 'favorites', label: 'Favorites', icon: Star },
]

const COMMUNICATIONS_NAV_ITEMS: NavItem[] = [
  { id: 'activity-feed', label: 'Activity Feed', icon: Activity },
  { id: 'email', label: 'Email', icon: Mail, badge: '23' },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'meetings', label: 'Meetings', icon: Video },
  { id: 'triage', label: 'Chat', icon: MessageSquare, badge: '5' },
  { id: 'calls', label: 'Calls', icon: Phone },
  { id: 'documents-shared', label: 'Documents Shared', icon: FileText },
]

const PERSONAL_NAV_ITEMS: NavItem[] = [
  { id: 'notes', label: 'Notes', icon: ScrollText },
  { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
  { id: 'brainstorming', label: 'Brainstorming Sessions', icon: Lightbulb },
  { id: 'personal-activity', label: 'Activity', icon: Activity },
]

/** Full IW sidebar for a role; Work items come from composed `workMenu` (see ia-sidebar). */
export function buildIwNavSections(workItems: NavItem[]): NavSection[] {
  return [
    {
      id: 'home',
      label: null,
      items: [{ id: 'home', label: 'Home', icon: Home }],
    },
    {
      id: 'my-work',
      label: 'My Work',
      items: MY_WORK_NAV_ITEMS,
    },
    {
      id: 'communications',
      label: 'Communications',
      items: COMMUNICATIONS_NAV_ITEMS,
    },
    {
      id: 'personal',
      label: 'Personal',
      items: PERSONAL_NAV_ITEMS,
    },
    {
      id: 'work',
      label: 'Work',
      items: workItems,
    },
    {
      id: 'platform',
      label: 'Platform',
      items: PLATFORM_NAV_ITEMS,
    },
    {
      id: 'administration',
      label: 'Administration',
      items: ADMINISTRATION_SHELL_NAV_ITEMS,
    },
  ]
}

/** Default nav before role projection (Home only in Work until onboarding completes). */
export const NAV_SECTIONS: NavSection[] = buildIwNavSections([])

export function buildNavIndex(sections: NavSection[]): Record<string, { item: NavItem; section: NavSection }> {
  return Object.fromEntries(
    sections.flatMap((section) => section.items.map((item) => [item.id, { item, section }])),
  )
}

export const NAV_INDEX = buildNavIndex(NAV_SECTIONS)

export const ICONS = {
  LayoutDashboard,
  Bot,
  Workflow,
  Shield,
}
