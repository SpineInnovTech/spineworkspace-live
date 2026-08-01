import { FileText, Users, Clock } from 'lucide-react'
import { BlockEditor } from '@/components/workspace/block-editor'

export const metadata = {
  title: 'Workspace — IntegrateWise Platform',
}

export default function WorkspacePage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-6 pb-24">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <FileText className="size-3.5" />
        Workspace / Ops / Q3 Rollout
      </div>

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

      <BlockEditor />

      <p className="mt-6 text-xs text-muted-foreground">
        Hover a block to insert, reorder, or delete. Everything on this canvas
        is full CRUD — Twin keeps it linked to your connected tools.
      </p>
    </div>
  )
}
