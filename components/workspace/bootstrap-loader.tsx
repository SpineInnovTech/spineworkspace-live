'use client'

import type { BootstrapFlow } from '@integratewise/bootstrap'

interface BootstrapLoaderProps {
  bootstrap: BootstrapFlow
}

const stageLabels: Record<string, string> = {
  idle: 'Starting...',
  authenticating: 'Confirming identity...',
  'resolving-org': 'Loading organization...',
  'resolving-role': 'Resolving permissions...',
  'loading-apps': 'Loading connected applications...',
  'hydrating-entity': 'Syncing workspace data...',
  ready: 'Ready',
  error: 'Error',
}

export function BootstrapLoader({ bootstrap }: BootstrapLoaderProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md space-y-8 px-4">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Initializing IntegrateWise</h1>
          <p className="text-sm text-muted-foreground">Setting up your workspace...</p>
        </div>

        <div className="space-y-4">
          {/* Progress bar */}
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${bootstrap.progress}%` }}
            />
          </div>

          {/* Status */}
          <div className="text-center">
            <p className="text-sm font-medium">{stageLabels[bootstrap.stage] || bootstrap.stage}</p>
            {bootstrap.message && <p className="text-xs text-muted-foreground mt-1">{bootstrap.message}</p>}
          </div>

          {/* Stage indicators */}
          <div className="grid grid-cols-2 gap-2 mt-8 text-xs">
            {[
              { key: 'authenticating', label: 'Auth' },
              { key: 'resolving-org', label: 'Organization' },
              { key: 'resolving-role', label: 'Permissions' },
              { key: 'loading-apps', label: 'Apps' },
              { key: 'hydrating-entity', label: 'Data Sync' },
              { key: 'ready', label: 'Ready' },
            ].map(({ key, label }) => {
              const stages = ['idle', 'authenticating', 'resolving-org', 'resolving-role', 'loading-apps', 'hydrating-entity', 'ready']
              const stageIndex = stages.indexOf(key as any)
              const bootstrapIndex = stages.indexOf(bootstrap.stage as any)
              const isActive = stageIndex <= bootstrapIndex
              const isCurrent = key === bootstrap.stage

              return (
                <div
                  key={key}
                  className={`p-2 rounded border transition-colors ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground border-primary'
                      : isActive
                        ? 'bg-secondary text-foreground border-secondary'
                        : 'bg-background text-muted-foreground border-border'
                  }`}
                >
                  {label}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
