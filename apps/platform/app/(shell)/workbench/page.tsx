import { FileText, Users, Clock, Table2 } from 'lucide-react'
import { BlockEditor } from '@/components/workspace/block-editor'
import { EntityTable } from '@/components/workbench/entity-table'

export const metadata = {
  title: 'Workbench — IntegrateWise Platform',
}

export default function WorkbenchPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6 pb-24">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <FileText className="size-3.5" />
        Workbench / Ops / Q3 Rollout
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Users className="size-3.5" />
          3 collaborators
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5" />
          Edited 6 minutes ago
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Twin syncing
        </span>
      </div>

      {/* Two-column layout: canvas left, entity table right */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Canvas — 3 col */}
        <div className="lg:col-span-3">
          <BlockEditor />
          <p className="mt-6 text-xs text-muted-foreground">
            Hover a block to insert, reorder, or delete. Everything on this canvas is full CRUD —
            Twin keeps it linked to your connected tools.
          </p>
        </div>

        {/* Entity table — 2 col */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 pb-3">
            <Table2 className="size-3.5 text-muted-foreground" />
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Entity projection
            </span>
          </div>
          <EntityTable />
        </div>
      </div>
    </div>
  )
}
