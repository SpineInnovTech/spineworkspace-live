"use client"

/**
 * Workspace Page — Full Platform Entry Point
 *
 * Mounts the complete IntegrateWise AppShell inside a MemoryRouter so
 * react-router hooks (useLocation, useSearchParams) work inside Next.js.
 * The AppShell owns its own auth flow and routes between all 12 domains.
 */

import { MemoryRouter } from "react-router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import AppShell from "@/AppShell"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})

export default function WorkspacePage() {
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    </QueryClientProvider>
  )
}
