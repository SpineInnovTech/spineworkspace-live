import type { ReactNode } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  XCircle,
} from 'lucide-react'

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

const variants = {
  info: {
    icon: Info,
    cls: 'border-[color:var(--oa-info)]/40 bg-[color:var(--oa-info)]/10 text-[color:var(--oa-info)]',
  },
  success: {
    icon: CheckCircle2,
    cls: 'border-[color:var(--oa-success)]/40 bg-[color:var(--oa-success)]/10 text-[color:var(--oa-success)]',
  },
  warning: {
    icon: AlertTriangle,
    cls: 'border-[color:var(--oa-warning)]/40 bg-[color:var(--oa-warning)]/10 text-[color:var(--oa-warning)]',
  },
  destructive: {
    icon: XCircle,
    cls: 'border-[color:var(--oa-destructive)]/40 bg-[color:var(--oa-destructive)]/10 text-[color:var(--oa-destructive)]',
  },
  policy: {
    icon: ShieldAlert,
    cls: 'border-primary/40 bg-primary/10 text-primary',
  },
} as const

export function Banner({
  variant = 'info',
  title,
  children,
  action,
  className,
}: {
  variant?: keyof typeof variants
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  const v = variants[variant]
  const Icon = v.icon
  return (
    <div
      role="status"
      className={cx(
        'flex items-start gap-3 rounded-lg border px-4 py-3',
        v.cls,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-6">{title}</p>
        {children ? (
          <div className="text-sm leading-6 opacity-90">{children}</div>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function Panel({
  title,
  description,
  children,
  actions,
  className,
}: {
  title?: string
  description?: string
  children: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cx(
        'rounded-lg border border-border bg-card text-card-foreground',
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
          <div>
            {title ? (
              <h3 className="text-sm font-semibold leading-6">{title}</h3>
            ) : null}
            {description ? (
              <p className="text-xs text-muted-foreground leading-5">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  )
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-muted-foreground leading-6">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
