import type { ProjectionId } from './types'

const RESERVED_HOSTS = new Set([
  'www', 'app', 'api', 'auth', 'platform', 'docs',
  'localhost', 'staging', 'dev',
])

export function isReservedHost(subdomain: string): boolean {
  return RESERVED_HOSTS.has(subdomain)
}

function hostParts(hostname: string): string[] {
  return hostname.split(':')[0].split('.')
}

export function resolveProjectionFromHost(hostname: string): ProjectionId | null {
  const parts = hostParts(hostname)
  if (parts.length <= 2) return null

  const subdomain = parts[0]
  if (!subdomain || subdomain === 'localhost') return null
  if (isReservedHost(subdomain)) return null

  return (HOST_TO_PROJECTION[subdomain] as ProjectionId) ?? null
}

/** Returns the subdomain when the host looks like a workspace URL but is not registered. */
export function getUnknownWorkspaceSubdomain(hostname: string): string | null {
  const parts = hostParts(hostname)
  if (parts.length <= 2) return null

  const subdomain = parts[0]
  if (!subdomain || subdomain === 'localhost') return null
  if (isReservedHost(subdomain)) return null
  if (HOST_TO_PROJECTION[subdomain]) return null

  return subdomain
}

export const HOST_TO_PROJECTION: Record<string, ProjectionId> = {
  founder: 'founder',
  sales: 'sales',
  cs: 'cs',
  marketing: 'marketing',
  finance: 'finance',
  operations: 'operations',
  product: 'product',
  engineering: 'engineering',
  'account-success': 'account-success',
  'technical-account-success': 'technical-account-success',
  'business-intelligence': 'business-intelligence',
  campaigns: 'campaigns',
  'knowledge-management': 'knowledge-management',
  revops: 'revops',
  support: 'support',
  brandstore: 'brandstore',
  'book-of-records': 'book-of-records',
  ops: 'ops',
}
