'use client'

import { useParams } from 'next/navigation'
import { useDepartment } from '@/components/providers/department-provider'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function WorkViewPage() {
  const params = useParams()
  const viewId = params.viewId as string
  const { department, workViews } = useDepartment()

  const currentView = workViews.find((v) => v.href === `/work/${viewId}`)

  if (!department) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">No Department Context</h1>
        <p className="text-muted-foreground">
          Navigate to a department subdomain to access work projections.
        </p>
      </div>
    )
  }

  if (!currentView) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">View Not Found</h1>
        <p className="text-muted-foreground">
          The view &quot;{viewId}&quot; is not available in the {department.name} workspace.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">{currentView.label}</h1>
        <p className="text-muted-foreground">{currentView.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: department.color }}
            />
            {department.name} — {currentView.label}
          </CardTitle>
          <CardDescription>
            Spine projection for {department.name} workspace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">Department</p>
                <p className="text-sm font-semibold">{department.name}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">View</p>
                <p className="text-sm font-semibold">{currentView.label}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-xs font-medium text-muted-foreground mb-1">Subdomain</p>
                <p className="text-sm font-semibold">{department.subdomain}.spineworkspace.com</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">
                This projection renders the operational surface for <strong>{currentView.label}</strong> within
                the {department.name} department. Connected to Spine for real-time entity resolution,
                Twin context, and governed write-back.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
