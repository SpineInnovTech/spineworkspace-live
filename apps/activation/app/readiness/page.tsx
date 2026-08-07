import { PageHeader } from '@integratewise/one-access-ui'
import { Check } from 'lucide-react'
import { ActivationShell } from '../../components/activation-shell'
import { READINESS_STAGES } from '../../lib/fixtures'

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export default function ReadinessPage() {
  return (
    <ActivationShell>
      <PageHeader
        title="Activation readiness"
        description="Deep-linkable readiness status for this workspace activation."
      />
      <div className="px-4 py-6 lg:px-6">
        <ol className="flex max-w-2xl flex-col gap-2">
          {READINESS_STAGES.map((r) => (
            <li
              key={r.id}
              className="flex items-start gap-3 rounded-md border border-border bg-card px-4 py-3"
            >
              <span
                className={cx(
                  'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold',
                  r.status === 'complete' &&
                    'border-primary bg-primary text-primary-foreground',
                  r.status === 'in-progress' &&
                    'border-[color:var(--oa-info)] text-[color:var(--oa-info)]',
                  r.status === 'blocked' &&
                    'border-[color:var(--oa-destructive)] text-[color:var(--oa-destructive)]',
                  r.status === 'pending' && 'border-border text-muted-foreground',
                )}
              >
                {r.status === 'complete' ? (
                  <Check className="h-3 w-3" aria-hidden />
                ) : (
                  r.label[0]
                )}
              </span>
              <div>
                <p className="text-sm font-medium">{r.label}</p>
                <p className="text-xs text-muted-foreground">{r.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </ActivationShell>
  )
}
