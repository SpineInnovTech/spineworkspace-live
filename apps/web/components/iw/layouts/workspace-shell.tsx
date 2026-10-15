'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  BrainCog,
  ChevronsUpDown,
  LogOut,
  Search,
  Settings,
  UserRound,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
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
import { SpineLogo } from '@/components/brand/spine-logo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { buildIwNavSections } from '@/components/iw/config/nav'
import { HomeView } from '@/components/iw/views/home'
import { MY_WORK_VIEWS } from '@/components/iw/views/my-work'
import { COMMUNICATIONS_VIEWS } from '@/components/iw/views/communications'
import { PERSONAL_VIEWS } from '@/components/iw/views/personal'
import { WORKSPACE_PRIMITIVE_VIEWS } from '@/components/iw/views/workspace-primitives'
import { DomainWorkSidebarView } from '@/components/iw/views/domain-work-sidebar-view'
import {
  buildWorkSidebarNavItems,
  defaultWorkNavItemId,
  parseWorkNavItemId,
  resolveUnifiedWorkSurface,
} from '@/components/iw/config/work-surface-index'
import { PLATFORM_VIEWS } from '@/components/iw/views/platform'
import { ADMIN_VIEWS } from '@/components/iw/views/admin'
import { EntityWorkspace } from '@/components/iw/dialogs/entity-workspace'
import { RoleProvider, useRoleProjection } from '@/components/iw/state/role-context'
import { WorkspaceProvider, useWorkspace } from '@/components/iw/state/workspace-store'
import { Toaster } from '@/components/ui/sonner'

import { TwinProvider } from "@/components/iw/twin/twin-context-provider"

import { PlatformSignOutMenuItem } from '@/components/auth/platform-sign-out-menu-item'
import { runPlatformSignOut } from '@/lib/auth/platform-sign-out'
import { useAuth } from '@/lib/auth-context'

const descopeProjectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID
const STATIC_VIEWS: Record<string, () => React.JSX.Element> = {
  home: HomeView,
  ...WORKSPACE_PRIMITIVE_VIEWS,
  ...MY_WORK_VIEWS,
  ...COMMUNICATIONS_VIEWS,
  ...PERSONAL_VIEWS,
  ...PLATFORM_VIEWS,
  ...ADMIN_VIEWS,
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

  const workSurface = useMemo(
    () =>
      projection
        ? resolveUnifiedWorkSurface(projection.department, projection.industry)
        : null,
    [projection],
  )

  const dynamicWorkViews = useMemo(() => {
    if (!projection) return {}
    const items = buildWorkSidebarNavItems(projection.department, projection.industry)
    return Object.fromEntries(
      items.map((item) => {
        const parsed = parseWorkNavItemId(item.id)
        if (!parsed) return [item.id, HomeView]
        return [
          item.id,
          () => (
            <DomainWorkSidebarView
              domainId={parsed.domainId}
              viewId={parsed.viewId}
              departmentId={projection.department}
              surfaceMode={workSurface?.mode}
            />
          ),
        ]
      }),
    ) as Record<string, () => React.JSX.Element>
  }, [projection, workSurface?.mode])

  const viewRegistry = useMemo(
    () => ({ ...STATIC_VIEWS, ...dynamicWorkViews }),
    [dynamicWorkViews],
  )

  const navigation = useMemo(() => {
    if (!projection) return buildIwNavSections([])
    const workItems = buildWorkSidebarNavItems(projection.department, projection.industry)
    return buildIwNavSections(workItems)
  }, [projection])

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
    const defaultWork = defaultWorkNavItemId(projection.department, projection.industry)
    if (!defaultWork) return
    setActiveView((currentView) => (currentView === 'home' ? defaultWork : currentView))
  }, [projection])

  useEffect(() => {
    if (activeView in viewRegistry) return
    if (!projection) {
      setActiveView('home')
      return
    }
    const fallback = defaultWorkNavItemId(projection.department, projection.industry)
    setActiveView(fallback ?? 'home')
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

  useEffect(() => {
    if (!projection) router.replace('/workspace/my-work')
  }, [projection, router])

  if (!projection) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Opening My Work…
      </div>
    )
  }

  const displayName = user?.name ?? 'Arya Kapoor'
  const displayEmail = user?.email ?? 'arya@spineworkspace.com'
  const displayAvatar = (user && 'avatar' in user && typeof user.avatar === 'string' ? user.avatar : undefined) ?? 'AK'

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <SpineLogo variant="on-dark" className="size-7 text-sidebar-foreground" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-none">SpineWorkspace</span>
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
                        onClick={() => setActiveView(item.id)}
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
            <DropdownMenuTrigger asChild>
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
            </DropdownMenuTrigger>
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
                {descopeProjectId ? (
                  <PlatformSignOutMenuItem mockSignOut={signOut} />
                ) : (
                  <DropdownMenuItem onClick={() => runPlatformSignOut(signOut)}>
                    <LogOut aria-hidden="true" />
                    Sign out
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Brand footer */}
          <div className="flex items-center gap-2 px-2 pt-2 border-t border-border/50">
            <SpineLogo variant="on-dark" className="size-4 text-sidebar-foreground/50" />
            <span className="text-[10px] text-muted-foreground/50">Powered by SpineWorkspace</span>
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
              <TooltipTrigger asChild>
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
              </TooltipTrigger>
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
