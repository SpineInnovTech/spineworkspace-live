'use client'

/**
 * Capability Dashboard
 * 
 * Unified interface for viewing and invoking all capabilities.
 * Displays registry, execution history, and capability browser.
 */

import React, { useState, useEffect } from 'react'
import type { CapabilityDefinition, CapabilityContext } from '@integratewise/capability-fabric'
import { useCapabilities } from '@integratewise/capability-fabric'
import { CapabilityShell } from './capability-shell'
import { MetricsDashboard } from './metrics-dashboard'

interface CapabilityDashboardProps {
  context: CapabilityContext
}

type ViewMode = 'browser' | 'execute' | 'history' | 'metrics'

export function CapabilityDashboard({ context }: CapabilityDashboardProps) {
  const { registry, engine } = useCapabilities()
  const [viewMode, setViewMode] = useState<ViewMode>('browser')
  const [selectedCapability, setSelectedCapability] = useState<CapabilityDefinition | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)

  const allCapabilities = registry.getAll()

  // Filter capabilities
  const filteredCapabilities = allCapabilities.filter((cap) => {
    const matchesSearch = cap.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cap.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !categoryFilter || cap.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Get unique categories
  const categories = Array.from(new Set(allCapabilities.map((c) => c.category)))

  // Group capabilities by category
  const capabilitiesByCategory = categories.reduce(
    (acc, category) => {
      acc[category] = filteredCapabilities.filter((c) => c.category === category)
      return acc
    },
    {} as Record<string, CapabilityDefinition[]>,
  )

  return (
    <div className="w-full h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-muted/30 px-6 py-4">
        <h1 className="text-3xl font-bold mb-2">Capability Fabric Dashboard</h1>
        <p className="text-muted-foreground">
          Total capabilities: {allCapabilities.length} | Filtered: {filteredCapabilities.length}
        </p>
      </div>

      {/* Toolbar */}
      <div className="border-b border-border px-6 py-4 space-y-3">
        {/* View Mode Tabs */}
        <div className="flex gap-2">
          {(['browser', 'execute', 'history', 'metrics'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {mode === 'browser' && '📋 Browser'}
              {mode === 'execute' && '⚡ Execute'}
              {mode === 'history' && '📊 History'}
              {mode === 'metrics' && '📈 Metrics & Learning'}
            </button>
          ))}
        </div>

        {/* Search and Filter */}
        {viewMode === 'browser' && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Search capabilities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground"
            />

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setCategoryFilter(null)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  !categoryFilter
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setCategoryFilter(category)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors capitalize ${
                    categoryFilter === category
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {viewMode === 'browser' && (
          <div className="space-y-6">
            {categories.map((category) => {
              const caps = capabilitiesByCategory[category]
              if (!caps || caps.length === 0) return null

              return (
                <div key={category}>
                  <h2 className="text-xl font-bold capitalize mb-3 text-foreground">
                    {category} ({caps.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {caps.map((capability) => (
                      <button
                        key={capability.id}
                        onClick={() => {
                          setSelectedCapability(capability)
                          setViewMode('execute')
                        }}
                        className="p-4 bg-muted/50 border border-border rounded-lg hover:border-primary hover:bg-muted transition-colors text-left"
                      >
                        <h3 className="font-semibold text-foreground mb-1">{capability.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {capability.description}
                        </p>
                        <div className="mt-2 text-xs text-muted-foreground font-mono">
                          {capability.id}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {viewMode === 'execute' && selectedCapability && (
          <CapabilityShell
            capability={selectedCapability}
            context={context}
            onExecute={() => {
              // After execution, could show history
            }}
          />
        )}

        {viewMode === 'history' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Execution History</h2>
            <p className="text-muted-foreground">Execution history tracking coming soon...</p>
          </div>
        )}

        {viewMode === 'metrics' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Metrics & Learning</h2>
            <MetricsDashboard />
          </div>
        )}
      </div>
    </div>
  )
}
