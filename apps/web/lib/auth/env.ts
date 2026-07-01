/**
 * Auth Environment Configuration
 */

const AUTH_PROVIDER = process.env.NEXT_PUBLIC_AUTH_PROVIDER as
  | 'supabase'
  | 'clerk'
  | 'descope'
  | undefined

// Validation
if (!AUTH_PROVIDER || !['supabase', 'clerk', 'descope'].includes(AUTH_PROVIDER)) {
  console.error(
    'NEXT_PUBLIC_AUTH_PROVIDER must be set to "supabase", "clerk", or "descope"'
  )
}

export const authConfig = {
  provider: AUTH_PROVIDER || ('descope' as 'supabase' | 'clerk' | 'descope'),
}

// Supabase config (required if using Supabase Auth)
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
}

// Clerk config (legacy — retained for the provider abstraction only)
export const clerkConfig = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  secretKey: process.env.CLERK_SECRET_KEY || '',
}

// Descope config (required if using Descope)
export const descopeConfig = {
  projectId: process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID || '',
  managementKey: process.env.DESCOPE_MANAGEMENT_KEY || '',
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: supabaseConfig.url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseConfig.anonKey,
}
