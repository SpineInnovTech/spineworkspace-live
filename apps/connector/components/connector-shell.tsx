'use client'

import { useState, type ReactNode } from 'react'
import {
  HOST_CLIENT_LIST,
  OneAccessHeader,
  type AccessContext,
} from '@integratewise/one-access-ui'
import {
  Boxes,
  Compass,
  Grid3x3,
  KeyRound,
  LayoutGrid,
  Network,
  ScrollText,
  Store,
  Activity as ActivityIcon,
} from 'lucide-react'
import { APP_URLS, DEFAULT_CONTEXT } from '../lib/fixtures'

const NAV = [
  { id: 'marketplace', name: 'Marketplace', href: '/marketplace', icon: Store },
  { id: 'connectors', name: 'Connections', href: '/connectors', icon: Boxes },
  { id: 'discovery', name: 'Discovery', href: '/discovery', icon: Compass },
  { id: 'capabilities', name: 'Capabilities', href: '/capabilities', icon: LayoutGrid },
  { id: 'matrices', name: 'Matrices', href: '/capability-matrix', icon: Grid3x3 },
  { id: 'hosts', name: 'Hosts', href: '/hosts', icon: Network },
  { id: 'grants', name: 'Grants', href: '/grants', icon: KeyRound },
  { id: 'publications', name: 'Publications', href: '/publications', icon: ScrollText },
  { id: 'activity', name: 'Activity', href: '/activity', icon: ActivityIcon },
]

export function ConnectorShell({
  children,
  active,
}: {
  children: ReactNode
  active: string
}) {
  const [context, setContext] = useState<AccessContext>(DEFAULT_CONTEXT)

  return (
    <div className="flex min-h-dvh flex-col">
      <OneAccessHeader
        context={context}
        hosts={HOST_CLIENT_LIST}
        urls={APP_URLS}
        currentApp="connector"
        onHostChange={(hostId) => {
          const host = HOST_CLIENT_LIST.find((h) => h.id === hostId)
          if (host) setContext((c) => ({ ...c, host }))
        }}
      />
      <div className="flex flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-border lg:block">
          <nav aria-label="Connector workspace" className="flex flex-col gap-0.5 p-3">
            {NAV.map((item) => {
              const Icon = item.icon
              const isActive = item.id === active
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {item.name}
                </a>
              )
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
