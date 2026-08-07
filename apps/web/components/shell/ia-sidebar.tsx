'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  commonZone,
  platformZone,
  type NavigationGroup,
  type NavigationItem,
  type NavigationSubGroup,
} from '@/lib/ia-navigation'
import { useDepartment } from '@/components/providers/department-provider'
import type { WorkViewDefinition } from '@/lib/department-context'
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
  Users2,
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
  ChevronDown,
  ChevronRight,
  Crown,
  Heart,
  Megaphone,
  DollarSign,
  Code,
  Award,
  Wrench,
  BarChart3,
  Send,
  Headphones,
  Palette,
  Database,
  Terminal,
  Target,
  TrendingUp,
  Workflow,
  LineChart,
  RefreshCw,
  Map,
  Package,
  Layers,
  Link2,
  Activity,
  FolderKanban,
  AlertTriangle,
  Upload,
  Search,
  LayoutDashboard,
  Plus,
  Image,
  Layout,
  CheckCircle,
  Ticket,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home, CheckSquare, Mail, ListTodo, Zap, Check, Bell, Clock, Star,
  MessageSquare, Calendar, Users, Users2, Phone, FileText, BookOpen,
  Library, Lightbulb, History, Grid, Plug, Store, Bot, Rocket, Network,
  Brain, Cog, Share2, Lock, Eye, Building2, Shield, CreditCard, Key,
  Crown, Heart, Megaphone, DollarSign, Code, Award, Wrench, BarChart3,
  Send, Headphones, Palette, Database, Terminal, Target, TrendingUp,
  Workflow, LineChart, RefreshCw, Map, Package, Layers, Link2, Activity,
  FolderKanban, AlertTriangle, Upload, Search, LayoutDashboard, Plus,
  Image, Layout, CheckCircle, Ticket,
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
        'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
        isActive
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
      title={item.description}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {!compact && <span className="flex-1 truncate">{item.label}</span>}
      {item.badge && !compact && (
        <Badge variant="secondary" className="text-xs h-5 px-1">
          {item.badge}
        </Badge>
      )}
    </Link>
  )
}

interface WorkViewItemProps {
  view: WorkViewDefinition
  isActive: boolean
  compact?: boolean
}

function WorkViewItem({ view, isActive, compact }: WorkViewItemProps) {
  const Icon = iconMap[view.icon] || Grid

  return (
    <Link
      href={view.href}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
        isActive
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
      title={view.description}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {!compact && <span className="flex-1 truncate">{view.label}</span>}
    </Link>
  )
}

interface SubGroupProps {
  subGroup: NavigationSubGroup
  currentPathname: string
  compact?: boolean
}

function SubGroup({ subGroup, currentPathname, compact }: SubGroupProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div className="space-y-0.5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        {!compact && <span>{subGroup.label}</span>}
      </button>
      {isOpen && (
        <div className="space-y-0.5 ml-1">
          {subGroup.items.map((item) => (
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

interface ZoneSectionProps {
  group: NavigationGroup
  currentPathname: string
  compact?: boolean
  defaultOpen?: boolean
}

function ZoneSection({ group, currentPathname, compact, defaultOpen = true }: ZoneSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors',
          'text-muted-foreground hover:text-foreground'
        )}
      >
        {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        {!compact && <span className="flex-1 text-left">{group.label}</span>}
      </button>

      {isOpen && (
        <div className="space-y-0.5">
          {group.items.map((item) => (
            <NavItemComponent
              key={item.id}
              item={item}
              isActive={currentPathname === item.href}
              compact={compact}
            />
          ))}
          {group.subGroups?.map((sg) => (
            <SubGroup
              key={sg.id}
              subGroup={sg}
              currentPathname={currentPathname}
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
  const { department, workViews } = useDepartment()

  return (
    <div
      className={cn(
        'h-full overflow-y-auto bg-background border-r border-border',
        compact ? 'w-16' : 'w-64',
        className
      )}
    >
      <div className="p-3 space-y-4">
        {!compact && (
          <div className="flex items-center gap-2 px-3 py-2">
            <div>
              <h1 className="font-bold text-sm text-foreground">
                {department ? department.name : 'IntegrateWise'}
              </h1>
              <p className="text-xs text-muted-foreground">
                {department ? 'Workspace' : 'SpineWorkspace'}
              </p>
            </div>
          </div>
        )}

        <nav className="space-y-3">
          {/* Zone 1: Common */}
          <ZoneSection
            group={commonZone}
            currentPathname={pathname}
            compact={compact}
          />

          {/* Zone 2: Work — department-specific projections */}
          <div className="space-y-1">
            <div className="border-t border-border pt-2">
              <div className={cn(
                'flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground',
              )}>
                {!compact && (
                  <span className="flex-1">
                    Work{department ? ` — ${department.name}` : ''}
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-0.5">
              {workViews.length > 0 ? (
                workViews.map((view) => (
                  <WorkViewItem
                    key={view.id}
                    view={view}
                    isActive={pathname === view.href}
                    compact={compact}
                  />
                ))
              ) : (
                !compact && (
                  <p className="px-3 py-2 text-xs text-muted-foreground italic">
                    Select a department subdomain to see work projections
                  </p>
                )
              )}
            </div>
          </div>

          {/* Zone 3: Platform */}
          <div className="border-t border-border pt-2">
            <ZoneSection
              group={platformZone}
              currentPathname={pathname}
              compact={compact}
              defaultOpen={false}
            />
          </div>
        </nav>
      </div>
    </div>
  )
}
