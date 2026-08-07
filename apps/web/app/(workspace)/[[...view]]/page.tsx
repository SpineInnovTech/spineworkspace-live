'use client'

import { useParams } from 'next/navigation'
import { useDepartment } from '@/components/providers/department-provider'
import { getProjectionOrNull, getViewByPath } from '@/lib/projection-registry/registry'
import type { ProjectionId } from '@/lib/projection-registry/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function WorkViewPage() {
  const params = useParams()
  const viewSegments = (params.view as string[] | undefined) ?? []
  const { department, slug } = useDepartment()

  const viewPath = viewSegments.join('/')

  if (!viewPath) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            {department ? `${department.name} Workspace` : 'IntegrateWise'}
          </h1>
          <p className="text-muted-foreground">
            {department
              ? department.description
              : 'Select a department subdomain to access your workspace projections.'}
          </p>
        </div>
        {department && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {department.workViews.map((view) => (
              <a
                key={view.id}
                href={view.href}
                className="block rounded-lg border bg-card p-4 hover:border-primary/50 hover:bg-accent/50 transition-colors"
              >
                <h3 className="font-semibold text-sm mb-1">{view.label}</h3>
                <p className="text-xs text-muted-foreground">{view.description}</p>
              </a>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (!slug) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">No Projection Context</h1>
        <p className="text-muted-foreground">
          Navigate to a department subdomain to access work projections.
        </p>
      </div>
    )
  }

  const manifest = getProjectionOrNull(slug)
  const view = manifest ? getViewByPath(slug as ProjectionId, viewPath) : null

  if (!view) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">View Not Found</h1>
        <p className="text-muted-foreground">
          The view &quot;{viewPath}&quot; is not available in the {department?.name ?? slug} workspace.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">{view.label}</h1>
        <p className="text-muted-foreground">{view.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {department && (
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: department.color }}
              />
            )}
            {department?.name} — {view.label}
          </CardTitle>
          <CardDescription>
            {view.kind} projection — {view.entity} entity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">Projection</p>
                <p className="text-sm font-semibold">{department?.name}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">View</p>
                <p className="text-sm font-semibold">{view.label}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">Kind</p>
                <p className="text-sm font-semibold capitalize">{view.kind}</p>
              </div>
            </div>

            {manifest && (
              <div className="border-t pt-4 space-y-3">
                {manifest.skills.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {manifest.skills.map((s) => (
                        <span key={s.id} className="text-xs bg-muted px-2 py-0.5 rounded-full">{s.label}</span>
                      ))}
                    </div>
                  </div>
                )}
                {manifest.agents.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Agents</p>
                    <div className="flex flex-wrap gap-1">
                      {manifest.agents.map((a) => (
                        <span key={a.id} className="text-xs bg-muted px-2 py-0.5 rounded-full">{a.label}</span>
                      ))}
                    </div>
                  </div>
                )}
                {manifest.workflows.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Workflows</p>
                    <div className="flex flex-wrap gap-1">
                      {manifest.workflows.map((w) => (
                        <span key={w.id} className="text-xs bg-muted px-2 py-0.5 rounded-full">{w.label}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">
                This projection renders the operational surface for <strong>{view.label}</strong> within
                the {department?.name} workspace. Connected to Spine for real-time entity resolution,
                Twin context, and governed write-back.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
