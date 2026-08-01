'use client'

import { useState } from 'react'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'
import { TwinPanel } from './twin-panel'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [twinOpen, setTwinOpen] = useState(true)

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          twinOpen={twinOpen}
          onToggleTwin={() => setTwinOpen((v) => !v)}
        />
        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
          {twinOpen && <TwinPanel />}
        </div>
      </div>
    </div>
  )
}
