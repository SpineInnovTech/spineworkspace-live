'use client'

import { usePlatform } from '@integratewise/bootstrap'
import { AiWorkspaceShell } from '@/components/ai-workspace/ai-workspace-shell'
import { BootstrapLoader } from './bootstrap-loader'

export function BootstrapShell() {
  const { workspace, bootstrap, isReady, error } = usePlatform()

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500">Error</h1>
          <p className="text-muted-foreground mt-2">{error}</p>
        </div>
      </div>
    )
  }

  if (!isReady || !workspace) {
    return <BootstrapLoader bootstrap={bootstrap} />
  }

  return (
    <AiWorkspaceShell
      user={{
        name: workspace.user.name || 'User',
        email: workspace.user.email,
      }}
      defaultTheme="dark"
    />
  )
}
