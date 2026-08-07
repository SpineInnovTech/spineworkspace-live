import type { ProjectionId, ProjectionManifest, ViewManifest } from './types'
import { mergeDonorViews } from './donor-view-inventory'
import { founder } from './work/founder'
import { sales } from './work/sales'
import { cs } from './work/cs'
import { marketing } from './work/marketing'
import { finance } from './work/finance'
import { operations } from './work/operations'
import { product } from './work/product'
import { engineering } from './work/engineering'
import { accountSuccess } from './work/account-success'
import { technicalAccountSuccess } from './work/technical-account-success'
import { businessIntelligence } from './work/business-intelligence'
import { campaigns } from './work/campaigns'
import { knowledgeManagement } from './work/knowledge-management'
import { revops } from './work/revops'
import { support } from './work/support'
import { brandstore } from './work/brandstore'
import { bookOfRecords } from './work/book-of-records'
import { ops } from './work/ops'

function enrich(manifest: ProjectionManifest): ProjectionManifest {
  return { ...manifest, views: mergeDonorViews(manifest) }
}

export const PROJECTION_REGISTRY: Record<ProjectionId, ProjectionManifest> = {
  founder: enrich(founder),
  sales: enrich(sales),
  cs: enrich(cs),
  marketing: enrich(marketing),
  finance: enrich(finance),
  operations: enrich(operations),
  product: enrich(product),
  engineering: enrich(engineering),
  'account-success': enrich(accountSuccess),
  'technical-account-success': enrich(technicalAccountSuccess),
  'business-intelligence': enrich(businessIntelligence),
  campaigns: enrich(campaigns),
  'knowledge-management': enrich(knowledgeManagement),
  revops: enrich(revops),
  support: enrich(support),
  brandstore: enrich(brandstore),
  'book-of-records': enrich(bookOfRecords),
  ops: enrich(ops),
}

export function getProjection(id: ProjectionId): ProjectionManifest {
  return PROJECTION_REGISTRY[id]
}

export function getProjectionOrNull(id: string): ProjectionManifest | null {
  return (PROJECTION_REGISTRY as Record<string, ProjectionManifest>)[id] ?? null
}

export function getViewByPath(projectionId: ProjectionId, viewPath: string): ViewManifest | null {
  const manifest = PROJECTION_REGISTRY[projectionId]
  if (!manifest) return null
  return manifest.views.find((v) => v.path === viewPath) ?? null
}

export function getAllProjectionIds(): ProjectionId[] {
  return Object.keys(PROJECTION_REGISTRY) as ProjectionId[]
}

export function getAllProjections(): ProjectionManifest[] {
  return Object.values(PROJECTION_REGISTRY)
}

export { type ProjectionId, type ProjectionManifest, type ViewManifest } from './types'
export { resolveProjectionFromHost, isReservedHost, HOST_TO_PROJECTION } from './hosts'
