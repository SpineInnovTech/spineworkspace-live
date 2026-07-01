'use client'

import { AiWorkspaceShell } from '@/components/ai-workspace/ai-workspace-shell'

export function BootstrapShell() {
  return (
    <AiWorkspaceShell
      user={{
        name: 'User',
        email: '',
      }}
      defaultTheme="dark"
    />
  )
}
