'use client'

import { useState } from 'react'
import { IASidebar } from './ia-sidebar'
import { useDepartment } from '@/components/providers/department-provider'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IAAppShellProps {
  children: React.ReactNode
  collapsedByDefault?: boolean
}

export function IAAppShell({ children, collapsedByDefault = false }: IAAppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsedByDefault)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const { department } = useDepartment()

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div
        className={cn(
          'hidden md:flex flex-col transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <IASidebar compact={isCollapsed} />
      </div>

      {/* Mobile Sidebar */}
      <div
        className={cn(
          'fixed inset-0 z-40 md:hidden transition-transform duration-300 transform',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
        <div className="absolute left-0 top-0 bottom-0 w-64 bg-background">
          <IASidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="border-b border-border bg-card h-14 flex items-center px-4 gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            {isMobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex h-8 w-8"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? '→' : '←'}
          </Button>

          {department && (
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: department.color }}
              />
              <span className="text-sm font-medium text-foreground">
                {department.name}
              </span>
            </div>
          )}

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            {/* Top bar actions */}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
