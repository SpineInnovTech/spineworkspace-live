'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  Bot,
  CheckSquare,
  Plug,
  Store,
  Settings,
  Shield,
} from 'lucide-react'

const nav = [
  {
    label: 'Platform',
    items: [
      { href: '/', label: 'Overview', icon: LayoutDashboard },
      { href: '/workspace', label: 'Workspace', icon: FileText },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { href: '/agents', label: 'Agents', icon: Bot },
      { href: '/approvals', label: 'Approvals', icon: CheckSquare, badge: 8 },
    ],
  },
  {
    label: 'Activation',
    items: [
      { href: '/connectors', label: 'Connectors', icon: Plug },
      { href: '/marketplace', label: 'Marketplace', icon: Store },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex size-6 items-center justify-center rounded-sm bg-primary">
          <Shield className="size-3.5 text-primary-foreground" />
        </div>
        <span className="text-sm font-semibold tracking-tight">
          IntegrateWise
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto p-3">
        {nav.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <span className="px-2 pb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {group.label}
            </span>
            {group.items.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${
                    active
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  }`}
                >
                  <Icon className="size-4" />
                  <span className="flex-1">{item.label}</span>
                  {'badge' in item && item.badge ? (
                    <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <Link
          href="/settings"
          className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
        >
          <Settings className="size-4" />
          Settings
        </Link>
      </div>
    </aside>
  )
}
