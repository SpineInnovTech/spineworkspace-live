'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BrainCog,
  ChevronsUpDown,
  Eye,
  LogOut,
  Search,
  Settings,
  UserRound,
} from 'lucide-react'
import { OnboardingFlow } from '@/components/iw/onboarding/onboarding-flow'
import { TwinPanel } from '@/components/iw/panels/twin-panel'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { NAV_SECTIONS, type NavItem } from '@/components/iw/config/nav'
import { HomeView } from '@/components/iw/views/home'
import { MY_WORK_VIEWS } from '@/components/iw/views/my-work'
import { COMMUNICATIONS_VIEWS } from '@/components/iw/views/communications'
import { PERSONAL_VIEWS } from '@/components/iw/views/personal'
import { WORKSPACE_PRIMITIVE_VIEWS } from '@/components/iw/views/workspace-primitives'
import { ProjectedWorkbench, WORK_VIEWS } from '@/components/iw/views/work'
import { PLATFORM_VIEWS } from '@/components/iw/views/platform'
import { ADMIN_VIEWS } from '@/components/iw/views/admin'
import { EntityWorkspace } from '@/components/iw/dialogs/entity-workspace'
import { RoleProvider, useRoleProjection } from '@/components/iw/state/role-context'
import { WorkspaceProvider, useWorkspace } from '@/components/iw/state/workspace-store'
import { Toaster } from '@/components/ui/sonner'

import { TwinProvider } from "@/components/iw/twin/twin-context-provider"

import { useAuth } from '@/lib/auth-context'
import {
  DEPARTMENT_L1_BRIDGES,
  DEPARTMENT_WORKBENCHES,
  getWorkbenchViewId,
  type IndustryId,
} from '@/components/iw/config/workbench-catalog'
import { domainRouteManifest } from '@/components/l1/domain-route-manifest'
import { getRuntimeDomainView } from '@/components/l1/domain-view-runtime-registry'
import type { RoleProjection } from '@/components/iw/state/role-context'

const STATIC_VIEWS: Record<string, () => React.JSX.Element> = {
  home: HomeView,
  ...WORKSPACE_PRIMITIVE_VIEWS,
  ...MY_WORK_VIEWS,
  ...COMMUNICATIONS_VIEWS,
  ...PERSONAL_VIEWS,
  ...WORK_VIEWS,
  ...PLATFORM_VIEWS,
  ...ADMIN_VIEWS,
}

const INDUSTRY_DOMAIN_PRIORITIES: Partial<Record<IndustryId, string[]>> = {
  SAAS_TECH: ['revops', 'salesops', 'account-success', 'product-engineering', 'it-admin'],
  PROFESSIONAL_SERVICES: ['bizops', 'service', 'finance', 'revops'],
  HEALTHCARE: ['service', 'account-success', 'it-admin', 'bizops'],
  EDUCATION: ['service', 'personal', 'marketing', 'bizops'],
  MANUFACTURING: ['bizops', 'procurement', 'service', 'finance'],
  AUTOMOTIVE: ['service', 'procurement', 'bizops', 'revops'],
  RETAIL_COMMERCE: ['marketing', 'salesops', 'revops', 'service', 'finance'],
  FINANCIAL_SERVICES: ['finance', 'revops', 'service', 'it-admin'],
  LOGISTICS: ['bizops', 'service', 'procurement', 'it-admin'],
  MEDIA: ['marketing', 'revops', 'salesops', 'product-engineering'],
  PUBLIC_SECTOR: ['service', 'bizops', 'it-admin', 'finance'],
}

type RoutedDomainView = {
  id: string
  label: string
  domainId: string
  domainLabel: string
  domainShortLabel: string
  viewId: string
}

const DOMAIN_METADATA: Record<string, { label: string; shortLabel: string }> = {
  'account-success': { label: 'Account Success', shortLabel: 'CS' },
  bizops: { label: 'Business Operations', shortLabel: 'BizOps' },
  finance: { label: 'Finance', shortLabel: 'Finance' },
  'it-admin': { label: 'IT Administration', shortLabel: 'IT' },
  leads: { label: 'Leads', shortLabel: 'Leads' },
  marketing: { label: 'Marketing', shortLabel: 'Mkt' },
  personal: { label: 'Personal Workspace', shortLabel: 'Personal' },
  procurement: { label: 'Procurement', shortLabel: 'Procure' },
  'product-engineering': { label: 'Product Engineering', shortLabel: 'Product' },
  revops: { label: 'Revenue Operations', shortLabel: 'RevOps' },
  salesops: { label: 'Sales Operations', shortLabel: 'SalesOps' },
  service: { label: 'Service', shortLabel: 'Service' },
}

const VIEW_LABEL_OVERRIDES: Record<string, string> = {
  csat: 'CSAT',
  sla: 'SLA Dashboard',
  crm: 'CRM',
  'cs-today': 'CS Today',
  'csm-accounts-hub': 'CSM Accounts Hub',
  'intelligence-center': 'Intelligence Center',
  'account-master': 'Account Master',
  'account-health': 'Account Health',
  'at-risk': 'At Risk',
  'account-team': 'Account Team',
  'people-team': 'People Team',
  'success-plans': 'Success Plans',
  'risk-register': 'Risk Register',
  'engagement-log': 'Engagement Log',
  'strategic-objectives': 'Strategic Objectives',
  'stakeholder-outcomes': 'Stakeholder Outcomes',
  'business-context': 'Business Context',
  'task-manager': 'Task Manager',
  'platform-health': 'Platform Health',
  'value-streams': 'Value Streams',
  'company-growth': 'Company Growth',
  'strategic-account-success': 'Strategic Account Success',
  'bizops-today': 'BizOps Today',
  'operations-center': 'Operations Center',
  'strategy-leadership': 'Strategy & Leadership',
  'founder-ops': 'Founder Ops',
  ceo: 'CEO',
  coo: 'COO',
  'cio-cto': 'CIO / CTO',
  'business-intelligence': 'Business Intelligence',
  'human-resources': 'Human Resources',
  'legal-compliance': 'Legal Compliance',
  'knowledge-management': 'Knowledge Management',
}

function toViewLabel(viewId: string) {
  const overridden = VIEW_LABEL_OVERRIDES[viewId]
  if (overridden) return overridden
  return viewId
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function getIndustryOrderedDomains(domains: string[], industry: IndustryId) {
  const priorities = INDUSTRY_DOMAIN_PRIORITIES[industry] ?? []
  return [...domains].sort((left, right) => {
    const leftIndex = priorities.indexOf(left)
    const rightIndex = priorities.indexOf(right)
    if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right)
    if (leftIndex === -1) return 1
    if (rightIndex === -1) return -1
    return leftIndex - rightIndex
  })
}

function buildRoutedDomainViews(projection: RoleProjection): RoutedDomainView[] {
  const bridge = DEPARTMENT_L1_BRIDGES[projection.department]
  const orderedDomains = getIndustryOrderedDomains(bridge.domains, projection.industry)

  let viewOrder = 2
  const mappedViews: RoutedDomainView[] = []

  for (const domainId of orderedDomains) {
    const domainMeta = DOMAIN_METADATA[domainId]
    const views = domainRouteManifest[domainId] ?? []
    if (!domainMeta || views.length === 0) continue

    for (const viewId of views) {
      mappedViews.push({
        id: `work-domain:${domainId}:${viewId}`,
        label: `View ${viewOrder} · ${toViewLabel(viewId)}`,
        domainId,
        domainLabel: domainMeta.label,
        domainShortLabel: domainMeta.shortLabel,
        viewId,
      })
      viewOrder += 1
    }
  }

  return mappedViews
}

function RoutedDomainSurface({
  departmentId,
  domainId,
  viewId,
  viewLabel,
}: {
  departmentId: RoleProjection['department']
  domainId: string
  viewId: string
  viewLabel: string
}) {
  const DomainViewComponent = getRuntimeDomainView(domainId, viewId)
  if (!DomainViewComponent) {
    return <ProjectedWorkbench departmentId={departmentId} viewLabel={viewLabel} />
  }

  return <DomainViewComponent />
}

export function WorkspaceShell() {
  return (
    <RoleProvider>
      <TwinProvider>
      <WorkspaceProvider>
        <WorkspaceShellContent />
        <EntityWorkspace />
        <Toaster position="bottom-right" />
      </WorkspaceProvider>
      </TwinProvider>
    </RoleProvider>
  )
}

function WorkspaceShellContent() {
  const router = useRouter()
  const { projection } = useRoleProjection()
  const { user, signOut } = useAuth()
  const {
    dispatch,
    openEntity,
    activeContext,
    activeSuggestions,
    pendingSuggestions,
    currentProjectionId,
    projectionCursors,
    projectionStatus,
    staleProjectionIds,
  } = useWorkspace()
  const [activeView, setActiveView] = useState('home')
  const [twinOpen, setTwinOpen] = useState(false)

  const routedDomainViews = useMemo(
    () => (projection ? buildRoutedDomainViews(projection) : []),
    [projection],
  )

  const dynamicWorkViews = useMemo<Record<string, () => React.JSX.Element>>(() => {
    if (!projection) return {}
    return Object.fromEntries(
      routedDomainViews.map((routedView) => [
        routedView.id,
        () => (
          <RoutedDomainSurface
            departmentId={projection.department}
            domainId={routedView.domainId}
            viewId={routedView.viewId}
            viewLabel={`${routedView.domainLabel} · ${toViewLabel(routedView.viewId)}`}
          />
        ),
      ]),
    )
  }, [projection, routedDomainViews])

  const viewRegistry = useMemo(
    () => ({ ...STATIC_VIEWS, ...dynamicWorkViews }),
    [dynamicWorkViews],
  )

  const navigation = useMemo(() => {
    if (!projection) return NAV_SECTIONS
    const activeWorkbench = DEPARTMENT_WORKBENCHES.find(
      (workbench) => workbench.departmentId === projection.department,
    )
    if (!activeWorkbench) return NAV_SECTIONS

    const workItems: NavItem[] = [
      {
        id: activeWorkbench.viewId,
        label: 'View 1 · Routed Workbench',
        icon: activeWorkbench.icon,
      },
      ...routedDomainViews.map((routedView) => ({
        id: routedView.id,
        label: routedView.label,
        icon: Eye,
        badge: routedView.domainShortLabel,
      })),
    ]

    return NAV_SECTIONS.map((section) =>
      section.id === 'work' ? { ...section, items: workItems } : section,
    )
  }, [projection, routedDomainViews])

  const ActiveView = viewRegistry[activeView] ?? HomeView
  const activeNav = useMemo(() => {
    for (const section of navigation) {
      const item = section.items.find((candidate) => candidate.id === activeView)
      if (item) return { section, item }
    }
    return null
  }, [activeView, navigation])
  const activeSectionLabel = activeNav?.section.label
  const activeItemLabel = activeNav?.item.label ?? 'Home'
  const activeSectionId = activeNav?.section.id
  const twinIndicatorCount =
    activeSuggestions.length > 0 ? activeSuggestions.length : pendingSuggestions.length
  const activeProjectionCursor = projectionCursors[currentProjectionId]
  const isProjectionStale = staleProjectionIds.includes(currentProjectionId)
  const activeProjectionStatus =
    projectionStatus[currentProjectionId] ??
    (activeProjectionCursor ? (isProjectionStale ? 'stale' : 'ready') : 'loading')

  const shellContext = useMemo(() => {
    if (activeSectionId === 'work' || activeView === 'views') {
      return {
        kind: 'view' as const,
        id: activeView,
        label: activeItemLabel,
        description: 'Operational lens over shared platform truth, projected through the workbench.',
      }
    }

    if (activeView === 'pages') {
      return {
        kind: 'page' as const,
        id: 'pages-home',
        label: 'Pages',
        description: 'Narrative pages linked to entities and live view embeds.',
      }
    }

    return {
      kind: 'workspace' as const,
      id: activeView,
      label: activeItemLabel,
      description: 'Projection-layer workspace surface fed by platform contracts and routed context.',
    }
  }, [activeItemLabel, activeSectionId, activeView])

  useEffect(() => {
    if (!projection) return
    const projectedWorkbenchView = getWorkbenchViewId(projection.department)
    setActiveView((currentView) => (currentView === 'home' ? projectedWorkbenchView : currentView))
  }, [projection])

  useEffect(() => {
    if (activeView in viewRegistry) return
    if (!projection) {
      setActiveView('home')
      return
    }
    setActiveView(getWorkbenchViewId(projection.department))
  }, [activeView, projection, viewRegistry])

  useEffect(() => {
    if (openEntity) return
    if (
      activeContext.kind === shellContext.kind &&
      activeContext.id === shellContext.id &&
      activeContext.label === shellContext.label &&
      activeContext.description === shellContext.description
    ) {
      return
    }
    dispatch({ type: 'set-active-context', context: shellContext })
  }, [activeContext, dispatch, openEntity, shellContext])

  if (!projection) {
    return (
      <OnboardingFlow
        onComplete={() => {
          // Role projection set in OnboardingFlow — component re-renders on state update.
        }}
      />
    )
  }

  const displayName = user?.name ?? 'Arya Kapoor'
  const displayEmail = user?.email ?? 'arya@integratewise.ai'
  const displayAvatar = user?.avatar ?? 'AK'

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <img
              src="/integratewise-logomark-woven.svg"
              alt="IntegrateWise"
              className="size-7 rounded-md"
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-none">IntegrateWise</span>
              <span className="mt-0.5 text-xs text-muted-foreground">Workspace One</span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          {navigation.map((section) => (
            <SidebarGroup key={section.id}>
              {section.label ? (
                <SidebarGroupLabel className="text-xs uppercase tracking-wider">
                  {section.label}
                </SidebarGroupLabel>
              ) : null}
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.items.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={activeView === item.id}
                        onClick={() => {
                          if (item.id.startsWith('work-domain:')) {
                            const [, domainId, viewId] = item.id.split(':')
                            router.push(`/domains/${domainId}/${viewId}`)
                          } else {
                            setActiveView(item.id)
                          }
                        }}
                        tooltip={item.label}
                      >
                        <item.icon aria-hidden="true" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.badge ? <SidebarMenuBadge>{item.badge}</SidebarMenuBadge> : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton size="lg" className="w-full">
                  <Avatar className="size-7">
                    <AvatarFallback className="text-xs">{displayAvatar}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="truncate text-sm font-medium leading-none">{displayName}</span>
                    <span className="mt-0.5 truncate text-xs text-muted-foreground">
                      {displayEmail}
                    </span>
                  </div>
                  <ChevronsUpDown className="text-muted-foreground" aria-hidden="true" />
                </SidebarMenuButton>
              }
            />
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuLabel>Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <UserRound aria-hidden="true" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings aria-hidden="true" />
                  Preferences
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOut aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Brand footer */}
          <div className="flex items-center gap-2 px-2 pt-2 border-t border-border/50">
            <img
              src="/integratewise-logomark-woven.svg"
              alt="IntegrateWise"
              className="w-4 h-4 rounded opacity-50"
            />
            <span className="text-[10px] text-muted-foreground/50">Powered by IntegrateWise</span>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex min-h-0 flex-col">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">{activeSectionLabel ?? 'Workspace'}</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">{activeItemLabel}</span>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Badge variant="outline" className="font-mono text-[10px]">
              {currentProjectionId}
            </Badge>
            <Badge
              variant="outline"
              className={
                activeProjectionStatus === 'ready'
                  ? 'border-primary/40 text-primary'
                  : activeProjectionStatus === 'stale'
                    ? 'border-chart-2/50 text-chart-2'
                    : activeProjectionStatus === 'error'
                      ? 'border-destructive/50 text-destructive'
                      : 'border-border text-muted-foreground'
              }
            >
              {activeProjectionStatus}
            </Badge>
            {activeProjectionCursor ? (
              <Badge variant="secondary" className="font-mono text-[10px]">
                seq {activeProjectionCursor.lastSequence}
              </Badge>
            ) : null}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search
                className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                placeholder="Search views, pages, and entities..."
                className="h-8 w-56 pl-8"
                aria-label="Search workspace"
              />
            </div>
            <Separator orientation="vertical" className="hidden h-4 md:block" />
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant={twinOpen ? 'secondary' : 'ghost'}
                    size="sm"
                    className="h-8 gap-1.5"
                    onClick={() => setTwinOpen((open) => !open)}
                    aria-expanded={twinOpen}
                    aria-label="Toggle Twin Co-worker"
                  >
                    <BrainCog className="size-4 text-primary" aria-hidden="true" />
                    <span className="hidden text-xs font-medium sm:inline">Twin</span>
                    {!twinOpen && twinIndicatorCount > 0 ? (
                      <Badge
                        variant="secondary"
                        className="ml-0.5 border-primary/30 bg-primary/15 px-1.5 py-0 text-[10px] text-primary"
                      >
                        {twinIndicatorCount}
                      </Badge>
                    ) : null}
                  </Button>
                }
              />
              <TooltipContent>{twinOpen ? 'Close Twin' : 'Open Twin Co-worker'}</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
            <ActiveView />
          </main>

          <TwinPanel
            open={twinOpen}
            onClose={() => setTwinOpen(false)}
            contextLabel={activeItemLabel}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
