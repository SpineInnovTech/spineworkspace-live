'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  navigationStructure,
  type NavigationGroup,
  type NavigationItem,
} from '@/lib/ia-navigation'
import {
  Home,
  CheckSquare,
  Mail,
  ListTodo,
  Zap,
  Check,
  Bell,
  Clock,
  Star,
  MessageSquare,
  Calendar,
  Users,
  Phone,
  FileText,
  BookOpen,
  Library,
  Lightbulb,
  History,
  Grid,
  Plug,
  Store,
  Bot,
  Rocket,
  Network,
  Brain,
  Cog,
  Share2,
  Lock,
  Eye,
  Building2,
  Shield,
  CreditCard,
  Key,
  Eye as EyeIcon,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'

// Icon map for dynamic rendering
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  CheckSquare,
  Mail,
  ListTodo,
  Zap,
  Check,
  Bell,
  Clock,
  Star,
  MessageSquare,
  Calendar,
  Users,
  Phone,
  FileText,
  BookOpen,
  Library,
  Lightbulb,
  History,
  Grid,
  Plug,
  Store,
  Bot,
  Rocket,
  Network,
  Brain,
  Cog,
  Share2,
  Lock,
  Eye: EyeIcon,
  Building2,
  Shield,
  CreditCard,
  Key,
}

interface NavItemProps {
  item: NavigationItem
  isActive: boolean
  compact?: boolean
}

function NavItemComponent({ item, isActive, compact }: NavItemProps) {
  const Icon = iconMap[item.icon] || Home

  return (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors relative',
        isActive
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
      title={item.description}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {!compact && <span className="flex-1">{item.label}</span>}
      {item.badge && !compact && (
        <Badge variant="secondary" className="text-xs h-5 px-1">
          {item.badge}
        </Badge>
      )}
    </Link>
  )
}

interface NavGroupProps {
  group: NavigationGroup
  currentPathname: string
  collapsible?: boolean
  compact?: boolean
}

function NavGroup({ group, currentPathname, collapsible = true, compact }: NavGroupProps) {
  const [isOpen, setIsOpen] = useState(true)
  const isGroupActive = group.items.some((item) => currentPathname.startsWith(item.href))

  const visibleItems = group.items.slice(0, compact ? 3 : undefined)

  return (
    <div className="space-y-1">
      {collapsible ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors',
            isGroupActive ? 'text-foreground bg-muted/50' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          <span className="flex-1 text-left">{group.label}</span>
        </button>
      ) : (
        <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {group.label}
        </div>
      )}

      {(!collapsible || isOpen) && (
        <div className="space-y-1">
          {visibleItems.map((item) => (
            <NavItemComponent
              key={item.id}
              item={item}
              isActive={currentPathname === item.href}
              compact={compact}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface IASidebarProps {
  compact?: boolean
  className?: string
}

export function IASidebar({ compact = false, className }: IASidebarProps) {
  const pathname = usePathname()

  return (
    <div
      className={cn(
        'h-full overflow-y-auto bg-background border-r border-border',
        compact ? 'w-16' : 'w-64',
        className
      )}
    >
      <div className="p-4 space-y-6">
        {/* Logo/branding */}
        <div className={cn('flex items-center gap-2 px-2', compact && 'justify-center')}>
          {!compact && (
            <div>
              <h1 className="font-bold text-sm text-foreground">Workbench</h1>
              <p className="text-xs text-muted-foreground">Navigation</p>
            </div>
          )}
        </div>

        {/* Navigation groups */}
        <nav className="space-y-4">
          {navigationStructure.map((group) => (
            <NavGroup
              key={group.layer}
              group={group}
              currentPathname={pathname}
              collapsible={true}
              compact={compact}
            />
          ))}
        </nav>

        {/* Spine domains reference (if not compact) */}
        {!compact && (
          <div className="space-y-2 border-t border-border pt-4 text-xs">
            <div className="font-semibold text-muted-foreground">Spine Domains</div>
            <div className="space-y-1">
              {['Work', 'Communication', 'Signal', 'Memory', 'Knowledge', 'Governance', 'Capability', 'Platform'].map(
                (domain) => (
                  <div key={domain} className="text-xs text-muted-foreground truncate">
                    • {domain}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
