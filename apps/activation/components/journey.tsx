'use client'

import { useState } from 'react'
import {
  Banner,
  Button,
  Panel,
} from '@integratewise/one-access-ui'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  ACTIVATION_STEPS,
  DISCOVERED_SOURCES,
  READINESS_STAGES,
} from '../lib/fixtures'

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function Journey() {
  const [current, setCurrent] = useState(0)
  const step = ACTIVATION_STEPS[current]
  const isFirst = current === 0
  const isLast = current === ACTIVATION_STEPS.length - 1

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[260px_1fr] lg:px-6">
      {/* Milestone rail */}
      <nav aria-label="Activation steps" className="lg:sticky lg:top-20 lg:self-start">
        <ol className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {ACTIVATION_STEPS.map((s, i) => {
            const done = i < current
            const active = i === current
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-current={active ? 'step' : undefined}
                  className={cx(
                    'flex w-full min-w-[180px] items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors lg:min-w-0',
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/50',
                  )}
                >
                  <span
                    className={cx(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
                      done
                        ? 'border-primary bg-primary text-primary-foreground'
                        : active
                          ? 'border-primary text-primary'
                          : 'border-border',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : s.index}
                  </span>
                  <span className="flex-1 truncate font-medium">{s.title}</span>
                  {s.optional ? (
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      Opt
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Step workspace */}
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Step {step.index} of {ACTIVATION_STEPS.length}
          </p>
          <h1 className="mt-1 text-balance text-2xl font-semibold tracking-tight">
            {step.title}
          </h1>
          <p className="mt-1 text-pretty text-sm text-muted-foreground leading-6">
            {step.description}
          </p>
        </div>

        <StepBody stepId={step.id} />

        <div className="flex items-center justify-between border-t border-border pt-4">
          <Button
            variant="secondary"
            disabled={isFirst}
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Back
          </Button>
          <div className="flex items-center gap-2">
            {step.optional ? (
              <Button variant="ghost" onClick={() => setCurrent((c) => c + 1)}>
                Skip
              </Button>
            ) : null}
            <Button
              onClick={() =>
                setCurrent((c) => Math.min(ACTIVATION_STEPS.length - 1, c + 1))
              }
              disabled={isLast}
            >
              {isLast ? 'Done' : 'Continue'}
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StepBody({ stepId }: { stepId: string }) {
  switch (stepId) {
    case 'welcome':
      return (
        <Panel>
          <div className="flex flex-col gap-3 text-sm leading-6">
            <p>
              This journey activates your tenant and workspace on the One Access
              Network. It works identically whether you arrived from
              IntegrateWise Web, ChatGPT, Claude, an MCP client, or any approved
              host.
            </p>
            <Banner variant="info" title="Host context preserved">
              Your initiating host and return destination are carried through
              every step and shown again at completion.
            </Banner>
          </div>
        </Panel>
      )
    case 'identity':
      return (
        <Panel title="Identity & organization">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" value="Jane Doe" />
            <Field label="Work email" value="jane@acme.com" />
            <Field label="Organization" value="Acme Corp" />
            <Field label="Tenant slug" value="acme" />
          </div>
        </Panel>
      )
    case 'org-dna':
      return (
        <Panel title="Org DNA">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Industry" value="B2B SaaS" />
            <Field label="Company size" value="50–200" />
            <Field label="Products / services" value="Subscriptions, usage billing" />
            <Field label="Departments" value="Sales, RevOps, Finance, Support" />
          </div>
        </Panel>
      )
    case 'goals':
      return (
        <Panel title="Goals & KPIs">
          <div className="flex flex-col gap-3">
            <Field label="Primary objective" value="Unify revenue data across tools" />
            <div className="flex flex-wrap gap-2">
              {['MRR', 'NRR', 'Churn', 'Pipeline velocity', 'ARPA'].map((k) => (
                <span
                  key={k}
                  className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium"
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
        </Panel>
      )
    case 'workspace':
      return (
        <Panel title="Workspace setup">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Workspace name" value="Production" />
            <Field label="Environment" value="production" />
            <Field label="Your role" value="Admin" />
            <Field label="Region" value="us-east" />
          </div>
        </Panel>
      )
    case 'discovery':
      return (
        <Panel
          title="Discovered sources"
          description="Sources detected from your host and workspace."
        >
          <ul className="flex flex-col gap-2">
            {DISCOVERED_SOURCES.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.kind} · via {s.via}
                  </p>
                </div>
                <span
                  className={cx(
                    'rounded-md border px-2 py-0.5 text-xs font-medium',
                    s.status === 'inherited' &&
                      'border-primary/40 bg-primary/10 text-primary',
                    s.status === 'available' &&
                      'border-[color:var(--oa-success)]/40 bg-[color:var(--oa-success)]/10 text-[color:var(--oa-success)]',
                    s.status === 'requires-auth' &&
                      'border-[color:var(--oa-warning)]/40 bg-[color:var(--oa-warning)]/10 text-[color:var(--oa-warning)]',
                  )}
                >
                  {s.status === 'inherited'
                    ? 'Inherited'
                    : s.status === 'available'
                      ? 'Available'
                      : 'Requires auth'}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )
    case 'connectors':
      return (
        <Panel title="Connector selection">
          <Banner variant="info" title="Shared access available">
            Two connections are inherited from your canonical host. You can add
            more connectors now or later from the Connector workspace.
          </Banner>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Stripe', 'OpenAI', 'HubSpot', 'Salesforce', 'Snowflake', 'Slack'].map(
              (c) => (
                <span
                  key={c}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-sm"
                >
                  {c}
                </span>
              ),
            )}
          </div>
        </Panel>
      )
    case 'readiness':
      return (
        <Panel
          title="Readiness checklist"
          description="Each stage must pass before the workspace is operational."
        >
          <ol className="flex flex-col gap-2">
            {READINESS_STAGES.map((r) => (
              <li
                key={r.id}
                className="flex items-start gap-3 rounded-md border border-border px-3 py-2.5"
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
        </Panel>
      )
    case 'invite':
      return (
        <Panel title="Invite teammates">
          <div className="flex flex-col gap-3">
            <Field label="Emails" value="marco@acme.com, priya@acme.com" />
            <Field label="Initial role" value="Member" />
          </div>
        </Panel>
      )
    case 'complete':
      return (
        <Panel>
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <p className="text-lg font-semibold">Activation complete</p>
            <p className="max-w-md text-sm text-muted-foreground leading-6">
              Your workspace is ready. Return to your initiating host or open
              the Connector workspace to manage connections and capabilities.
            </p>
            <div className="mt-2 flex gap-2">
              <Button>Return to host</Button>
              <Button variant="secondary">Open Connector</Button>
            </div>
          </div>
        </Panel>
      )
    default:
      return null
  }
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        defaultValue={value}
        className="h-10 rounded-md border border-input bg-card px-3 text-sm text-foreground"
      />
    </label>
  )
}
