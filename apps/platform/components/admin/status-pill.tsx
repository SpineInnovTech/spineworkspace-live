import { cn } from '@/lib/utils'

export type ConsoleStatus =
  | 'Healthy'
  | 'Active'
  | 'Degraded'
  | 'Pending'
  | 'Paused'
  | 'Revoked'

interface StatusPillProps {
  status: ConsoleStatus
}

const tone: Record<ConsoleStatus, string> = {
  Healthy:
    'bg-[#46a758]/10 text-[#46a758] ring-[#46a758]/20',
  Active:
    'bg-primary/10 text-primary ring-primary/20',
  Degraded:
    'bg-[#f5a623]/10 text-[#f5a623] ring-[#f5a623]/20',
  Pending:
    'bg-[#7c6fae]/10 text-[#9d8df7] ring-[#7c6fae]/20',
  Paused:
    'bg-muted text-muted-foreground ring-border/70',
  Revoked:
    'bg-destructive/10 text-destructive ring-destructive/20',
}

export function StatusPill({ status }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1',
        tone[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}
