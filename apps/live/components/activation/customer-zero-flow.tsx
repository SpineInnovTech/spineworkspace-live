'use client'

/**
 * Customer Zero Activation Flow
 *
 * Unified journey: Landing → Onboarding → Login → Workspace
 *
 * Orchestrates:
 * 1. Tenant discovery from MCP (Spine)
 * 2. Workspace context assembly
 * 3. User profile creation
 * 4. Connector OAuth flows
 * 5. Domain-specific setup (CSM, Revenue, etc.)
 * 6. First capability unlock
 */

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { useAuthContext } from '@/contexts/auth-context'

interface CustomerZeroState {
  step: 'landing' | 'onboarding' | 'login' | 'workspace' | 'error'
  tenantId?: string
  userId?: string
  workspaceId?: string
  selectedDomain?: string
  connectorStatus?: Record<string, boolean>
  activationProgress: number
  errorMessage?: string
}

interface TenantContext {
  id: string
  name: string
  domains: string[]
  connectors: string[]
  defaultDomain: string
}

interface WorkspaceContext {
  id: string
  tenantId: string
  userId: string
  name: string
  role: string
  domain: string
  connectors: Record<string, { configured: boolean; lastSync?: string }>
}

export function CustomerZeroFlow() {
  const router = useRouter()
  const { user: authUser, isAuthenticated: isSignedIn, isLoading: isLoaded } = useAuthContext()
  const [state, setState] = useState<CustomerZeroState>({
    step: 'landing',
    activationProgress: 0,
  })

  // Fetch tenant context from Spine via MCP pool
  const { data: tenantContext, error: tenantError } = useSWR<TenantContext>(
    state.tenantId ? `/api/spine/tenant/${state.tenantId}` : null,
    (url) =>
      fetch(url).then(async (r) => {
        if (!r.ok) throw new Error(`Failed to fetch tenant: ${r.statusText}`)
        return r.json()
      }),
    { revalidateOnFocus: false, dedupingInterval: 5000 }
  )

  // Fetch workspace context (or create if first activation)
  const { data: workspaceContext, error: workspaceError } = useSWR<WorkspaceContext>(
    userId && state.tenantId ? `/api/spine/workspace/${userId}/${state.tenantId}` : null,
    (url) =>
      fetch(url).then(async (r) => {
        if (!r.ok && r.status === 404) {
          // Create new workspace on first activation
          const createRes = await fetch('/api/spine/workspace', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tenantId: state.tenantId,
              userId,
              domain: tenantContext?.defaultDomain || 'personal',
            }),
          })
          if (!createRes.ok) throw new Error(`Failed to create workspace`)
          return createRes.json()
        }
        if (!r.ok) throw new Error(`Failed to fetch workspace: ${r.statusText}`)
        return r.json()
      }),
    { revalidateOnFocus: false, dedupingInterval: 5000 }
  )

  const userId = authUser?.id ?? null;

  // Step 1: Detect tenant from domain or allow selection
  useEffect(() => {
    if (!isLoaded) return

    if (isSignedIn && userId) {
      // User already authenticated
      setState((s) => ({
        ...s,
        step: 'workspace',
        userId,
        activationProgress: 100,
      }))
      router.push('/workspace')
    } else if (state.step === 'landing') {
      // Landing page shown; waiting for user to select or sign in
      setState((s) => ({ ...s, activationProgress: 25 }))
    }
  }, [isLoaded, isSignedIn, userId, router])

  // Step 2: Move to onboarding when tenant is known
  useEffect(() => {
    if (state.step === 'landing' && state.tenantId && tenantContext && !workspaceContext) {
      setState((s) => ({
        ...s,
        step: 'onboarding',
        activationProgress: 50,
      }))
    }
  }, [state.step, state.tenantId, tenantContext, workspaceContext])

  // Step 3: Move to login if not authenticated
  useEffect(() => {
    if (state.step === 'onboarding' && isLoaded && !isSignedIn) {
      setState((s) => ({
        ...s,
        step: 'login',
        activationProgress: 60,
      }))
    }
  }, [state.step, isLoaded, isSignedIn])

  // Step 4: Proceed to workspace after workspace context is ready
  useEffect(() => {
    if (state.step === 'login' && isSignedIn && userId && workspaceContext) {
      setState((s) => ({
        ...s,
        step: 'workspace',
        workspaceId: workspaceContext.id,
        activationProgress: 100,
      }))
      // Redirect handled by useEffect above
    }
  }, [state.step, isSignedIn, userId, workspaceContext])

  // Error handling
  useEffect(() => {
    if (tenantError || workspaceError) {
      setState((s) => ({
        ...s,
        step: 'error',
        errorMessage: (tenantError || workspaceError)?.message || 'Activation failed',
        activationProgress: 0,
      }))
    }
  }, [tenantError, workspaceError])

  const handleTenantSelect = useCallback((tenantId: string) => {
    setState((s) => ({
      ...s,
      tenantId,
      activationProgress: 35,
    }))
  }, [])

  const handleDomainSelect = useCallback((domain: string) => {
    setState((s) => ({
      ...s,
      selectedDomain: domain,
      activationProgress: 55,
    }))
  }, [])

  // Render based on step
  switch (state.step) {
    case 'landing':
      return (
        <LandingStep
          tenantContext={tenantContext}
          onTenantSelect={handleTenantSelect}
          progress={state.activationProgress}
        />
      )

    case 'onboarding':
      return (
        <OnboardingStep
          tenant={tenantContext!}
          workspace={workspaceContext}
          onDomainSelect={handleDomainSelect}
          progress={state.activationProgress}
        />
      )

    case 'login':
      return <LoginStep tenant={tenantContext} progress={state.activationProgress} />

    case 'workspace':
      return <WorkspaceStep workspace={workspaceContext!} progress={state.activationProgress} />

    case 'error':
      return <ErrorStep message={state.errorMessage} onRetry={() => window.location.reload()} />

    default:
      return <div>Loading...</div>
  }
}

// ─── Landing Step ─────────────────────────────────────────────────────────────

function LandingStep({
  tenantContext,
  onTenantSelect,
  progress,
}: {
  tenantContext?: TenantContext
  onTenantSelect: (tenantId: string) => void
  progress: number
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">IntegrateWise</h1>
          <p className="text-slate-400">Enterprise Operations, Unified</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-semibold text-white">Select Your Organization</h2>
          {tenantContext ? (
            <button
              onClick={() => onTenantSelect(tenantContext.id)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition"
            >
              {tenantContext.name}
            </button>
          ) : (
            <div className="text-slate-400 text-sm animate-pulse">Loading organizations...</div>
          )}
        </div>

        <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Activation Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Onboarding Step ──────────────────────────────────────────────────────────

function OnboardingStep({
  tenant,
  workspace,
  onDomainSelect,
  progress,
}: {
  tenant: TenantContext
  workspace?: WorkspaceContext
  onDomainSelect: (domain: string) => void
  progress: number
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">Choose Your Domain</h2>
          <p className="text-slate-400">
            Select the operational area where you spend most time
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tenant.domains.map((domain) => (
            <button
              key={domain}
              onClick={() => onDomainSelect(domain)}
              className="p-6 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 hover:border-blue-500 transition text-left"
            >
              <h3 className="text-lg font-semibold text-white capitalize">{domain}</h3>
              <p className="text-sm text-slate-400 mt-2">Specialized views and capabilities</p>
            </button>
          ))}
        </div>

        <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Activation Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Login Step ────────────────────────────────────────────────────────────────

function LoginStep({
  tenant,
  progress,
}: {
  tenant?: TenantContext
  progress: number
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">Sign In</h2>
          <p className="text-slate-400">{tenant?.name || 'IntegrateWise'}</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="text-slate-400 text-center py-8">
            Authentication — will be rendered by parent route
          </div>
        </div>

        <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Activation Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Workspace Step ───────────────────────────────────────────────────────────

function WorkspaceStep({
  workspace,
  progress,
}: {
  workspace: WorkspaceContext
  progress: number
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">Welcome to IntegrateWise</h2>
          <p className="text-slate-400">{workspace.name}</p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 space-y-4">
          <div>
            <p className="text-sm text-slate-400">Domain</p>
            <p className="text-lg font-semibold text-white capitalize">{workspace.domain}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Role</p>
            <p className="text-lg font-semibold text-white capitalize">{workspace.role}</p>
          </div>
        </div>

        <div className="bg-slate-700 bg-opacity-50 rounded-lg p-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Activation Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="text-center text-slate-400 text-sm">
          Setting up your workspace... you'll be redirected shortly.
        </p>
      </div>
    </div>
  )
}

// ─── Error Step ────────────────────────────────────────────────────────────────

function ErrorStep({
  message,
  onRetry,
}: {
  message?: string
  onRetry: () => void
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-red-400 mb-2">Activation Failed</h2>
        </div>

        <div className="bg-red-950 bg-opacity-30 border border-red-700 rounded-lg p-6">
          <p className="text-red-300">{message || 'An error occurred during activation'}</p>
        </div>

        <button
          onClick={onRetry}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}
