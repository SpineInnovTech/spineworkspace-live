'use client'

import { useParams } from 'next/navigation'
import { useDepartment } from '@/components/providers/department-provider'
import { ProjectionViewShell } from '@/components/projection-runtime/projection-view-shell'
import { getProjectionOrNull, getViewByPath } from '@/lib/projection-registry/registry'
import type { ProjectionId } from '@/lib/projection-registry/types'

export default function WorkViewPage() {
  const params = useParams()
  const rawSegments = params.view
  const viewSegments = Array.isArray(rawSegments) ? rawSegments : rawSegments ? [rawSegments] : []
  const { department, slug } = useDepartment()
  const viewPath = viewSegments.join('/')

  if (!slug) {
    return (
      <div className="p-6">
        <h1 className="mb-2 text-2xl font-bold">No Projection Context</h1>
        <p className="text-muted-foreground">Navigate to a projection subdomain to access Work.</p>
      </div>
    )
  }

  const manifest = getProjectionOrNull(slug)
  const view = manifest && viewPath ? getViewByPath(slug as ProjectionId, viewPath) : manifest?.views[0] ?? null

  if (!manifest || !view) {
    return (
      <div className="p-6">
        <h1 className="mb-2 text-2xl font-bold">View Not Found</h1>
        <p className="text-muted-foreground">
          The view &quot;{viewPath || 'home'}&quot; is not available in the {department?.name ?? slug} workspace.
        </p>
      </div>
    )
  }

  return <ProjectionViewShell manifest={manifest} view={view} departmentColor={department?.color} />
}
