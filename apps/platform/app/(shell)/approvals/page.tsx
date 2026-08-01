import { ApprovalQueue } from '@/components/approvals/approval-queue'

export const metadata = {
  title: 'Approvals — IntegrateWise Platform',
}

export default function ApprovalsPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Approvals</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every agent action lands here first. Nothing executes without your
          decision.
        </p>
      </div>
      <ApprovalQueue />
    </div>
  )
}
