/**
 * Auth Provider Factory
 * Returns the appropriate auth provider based on configuration
 */

import type { AuthProvider } from './types'
import { authConfig } from './env'
import { supabaseAuthProvider } from './providers/supabase-auth'
import { descopeAuthProvider } from './providers/descope-auth'

let authProviderInstance: AuthProvider | null = null

/**
 * Get the configured auth provider
 */
export function getAuthProvider(): AuthProvider {
  if (authProviderInstance) {
    return authProviderInstance
  }

  switch (authConfig.provider) {
    case 'supabase':
      authProviderInstance = supabaseAuthProvider
      break
    case 'clerk':
      throw new Error(
        'Clerk auth has been removed. Set NEXT_PUBLIC_AUTH_PROVIDER to "descope".'
      )
    case 'descope':
      authProviderInstance = descopeAuthProvider
      break
    default:
      throw new Error(`Unknown auth provider: ${authConfig.provider}`)
  }

  return authProviderInstance
}

/**
 * Get current auth provider name
 */
export function getAuthProviderName(): 'supabase' | 'clerk' | 'descope' {
  return authConfig.provider
}

/**
 * Check if using Supabase Auth
 */
export function isSupabaseAuth(): boolean {
  return authConfig.provider === 'supabase'
}

/**
 * Check if using Clerk Auth
 */
export function isClerkAuth(): boolean {
  return authConfig.provider === 'clerk'
}

/**
 * Check if using Descope
 */
export function isDescopeAuth(): boolean {
  return authConfig.provider === 'descope'
}
