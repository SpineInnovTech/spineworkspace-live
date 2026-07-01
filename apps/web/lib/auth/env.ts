/**
 * Auth Environment Configuration
 */

const AUTH_PROVIDER = process.env.NEXT_PUBLIC_AUTH_PROVIDER as
  | 'supabase'
  | 'clerk'
  | 'stack'
  | undefined

// Validation
if (!AUTH_PROVIDER || !['supabase', 'clerk', 'stack'].includes(AUTH_PROVIDER)) {
  console.error(
    'NEXT_PUBLIC_AUTH_PROVIDER must be set to "supabase", "clerk", or "stack"'
  )
}

export const authConfig = {
  provider: AUTH_PROVIDER || ('stack' as 'supabase' | 'clerk' | 'stack'),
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

// Stack Auth config (required if using Stack Auth)
export const stackConfig = {
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || '',
  publishableClientKey: process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || '',
  secretServerKey: process.env.STACK_SECRET_SERVER_KEY || '',
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: supabaseConfig.url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseConfig.anonKey,
}
