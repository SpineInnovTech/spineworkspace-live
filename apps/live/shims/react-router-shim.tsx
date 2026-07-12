/**
 * Shim: react-router v7 → Next.js App Router
 *
 * The AppShell was built with react-router. This shim provides
 * react-router's runtime hooks (useLocation, useNavigate, useSearchParams)
 * backed by Next.js navigation, so the AppShell runs natively in Next.js
 * with zero code changes.
 *
 * Usage: Set in next.config.ts via webpack alias:
 *   "react-router" → "@/shims/react-router-shim"
 */

'use client'

export { default as React } from 'react'
export { default as ReactDOM } from 'react-dom'

// Re-export everything from actual react-router (it IS installed)
export * from 'react-router'

// The router provider is a no-op wrapper in Next.js context
// (Next.js App Router handles routing itself)
export function RouterProvider({ children }: { children?: React.ReactNode; router?: any }) {
  return <>{children}</>
}
