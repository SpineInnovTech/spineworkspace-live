'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle, 
  Briefcase,
  CheckCircle2,
  GitBranch,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Sparkles} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  DataTable,
  PageHeader,
  Stat,
  StatRow,
  StatusBadge} from '@/components/iw/primitives'
import { useConnectedEcosystem } from '@/lib/platform/connected-ecosystem-client'
import { EcosystemActivationBench } from '@/components/platform/ecosystem-activation-bench'
import type { ConnectedEcosystemEstate } from '@spineworkspace/contracts'

type EcosystemEstateProvider = ConnectedEcosystemEstate['providers'][number]

type Tone = 'positive' | 'neutral' | 'warning' | 'negative'

function routeTone(status: string): Tone {
  if (status === 'reachable' || status === 'verified') return 'positive'
  if (status === 'expired' || status === 'broken') return 'negative'
  return 'neutral'
}

function bindingTone(status: string): Tone {
  if (status === 'verified') return 'positive'
  if (status === 'expired' || status === 'invalid') return 'negative'
  return 'neutral'
}

function stateTone(state?: string): Tone {
  if (state === 'CONNECTED_ACCOUNT_VERIFIED' || state === 'AUTHORIZED_AND_CONNECTED') return 'positive'
  if (state?.includes('EXPIRED') || state?.includes('CONFLICTING')) return 'negative'
  if (state?.includes('UNRESOLVED') || state?.includes('UNKNOWN')) return 'warning'
  return 'neutral'
}

function formatDateTime(value: string): string {
  const d = new Date(value)
  return Number.isNaN(d.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(d)
}

function ProviderCard({ provider }: { provider: EcosystemEstateProvider }) {
  const routeCount = provider.accounts.reduce((n, a) => n + a.routes.length, 0)
  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <span translate="no">{provider.name}</span>
            {!provider.declared ? <StatusBadge tone="warning">undeclared</StatusBadge> : null}
          </CardTitle>
          <span className="text-xs text-muted-foreground tabular-nums">
            {routeCount} routes · {provider.accounts.filter((a) => a.fingerprint).length} accounts
          </span>
        </div>
      </CardHeader>
      <CardContent className="divide-y p-0">
        {provider.accounts.map((account, i) => (
          <div key={account.fingerprint ?? `unresolved-${i}`} className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium" translate="no">
                {account.displayName || account.fingerprint || 'account unresolved'}
              </span>
              {account.ecosystemState ? (
                <StatusBadge tone={stateTone(account.ecosystemState)}>
                  {account.ecosystemState}
                </StatusBadge>
              ) : null}
              {typeof account.confidence === 'number' ? (
                <span className="text-xs text-muted-foreground tabular-nums">
                  conf {account.confidence.toFixed(2)}
                </span>
              ) : null}
            </div>
            <div className="mt-2 space-y-1.5">
              {account.routes.map((route) => (
                <div
                  key={route.routeId}
                  className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
                >
                  <span className="font-medium text-foreground" translate="no">
                    {route.host}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span translate="no">{route.accessSurface}</span>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[16rem] truncate" translate="no">
                    {route.serverId}
                  </span>
                  <StatusBadge tone={routeTone(route.routeStatus)}>{route.routeStatus}</StatusBadge>
                  <StatusBadge
                    tone={
                      route.classification === 'SAME_ACCOUNT_DUPLICATE_ROUTE'
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {route.classification}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function ConnectedEcosystemView() {
  const ecosystem = useConnectedEcosystem()
  const [filter, setFilter] = useState('')

  const estate = ecosystem.data?.estate
  const work = ecosystem.data?.activeWorkContext

  const authorityNames = useMemo(
    () =>
      (estate?.authoritySet ?? [])
        .map(
          (a) =>
            (a as { display_name?: string; idp?: string; provider?: string }).display_name ||
            (a as { idp?: string }).idp ||
            (a as { provider?: string }).provider,
        )
        .filter((v): v is string => Boolean(v)),
    [estate],
  )

  const tenantLabel =
    authorityNames.length > 0
      ? 'Session-scoped workspace'
      : 'Tenant resolved by Gateway session'

  const hostSet = useMemo(
    () =>
      [
        ...new Set(
          (estate?.providers ?? []).flatMap((p) =>
            p.accounts.flatMap((a) => a.routes.map((r) => r.host)),
          ),
        ),
      ].sort(),
    [estate],
  )

  const providers = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return estate?.providers ?? []
    return (estate?.providers ?? []).filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        (p.name || '').toLowerCase().includes(q) ||
        p.accounts.some(
          (a) =>
            (a.displayName || a.fingerprint || '').toLowerCase().includes(q) ||
            a.routes.some((r) => r.host.toLowerCase().includes(q)),
        ),
    )
  }, [estate, filter])

  if (ecosystem.loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Loading resolved estate from Spine…</p>
      </div>
    )
  }

  if (ecosystem.error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
        <AlertTriangle className="h-6 w-6 text-destructive" aria-hidden="true" />
        <p className="text-sm font-medium">Connected ecosystem unavailable</p>
        <p className="max-w-md text-center text-xs text-muted-foreground">
          The gateway did not return estate evidence ({ecosystem.error.message}). Check the
          gateway deployment and the service credential, then retry.
        </p>
        <Button variant="outline" size="sm" onClick={() => ecosystem.refetch()}>
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      </div>
    )
  }

  if (!estate) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
        <GitBranch className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-medium">Connect your first source</p>
        <p className="max-w-md text-center text-xs text-muted-foreground">
          Set up a connection, approve the access you want to share, and check that your first records have arrived.
        </p>
        <Button asChild><Link href="/workspace/setup#setup-connection">Start guided setup</Link></Button>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Connected Ecosystem"
        description="Hosts, provider identities, auth bindings, and connection routes discovered through existing connections — persisted in Spine. Credentials stay with their owners."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="border-[#BAE0FF] bg-[#F0F7FF] text-[#0176D3] hover:bg-[#EAF4FF]">
              <Link href="/workspace/host-environments">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Host Environments (HCE)
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => ecosystem.refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-6 py-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Tenant</p>
            <p className="text-sm font-semibold" translate="no">
              {tenantLabel}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Identity Authority
            </p>
            <p className="text-sm font-semibold" translate="no">
              {authorityNames.join(', ') || '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Hosts</p>
            <p className="text-sm font-semibold" translate="no">
              {hostSet.join(', ') || '—'}
            </p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Graph snapshot
            </p>
            <p className="text-xs text-muted-foreground">{formatDateTime(estate.generatedAt)}</p>
          </div>
        </CardContent>
      </Card>

      {work?.state === 'active' ? (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 py-3">
            <Briefcase className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span className="text-sm font-medium" translate="no">
              {work.contextId}
            </span>
            <StatusBadge tone="positive">active work</StatusBadge>
            {work.entity?.id ? (
              <span className="text-xs text-muted-foreground" translate="no">
                entity {work.entity.id}
              </span>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <EcosystemActivationBench workContext={work} />

      <StatRow>
        <Stat
          label="Providers"
          value={String(estate.providers.length)}
          hint={`${estate.providers.filter((p) => p.declared).length} declared in registry`}
        />
        <Stat
          label="Auth Bindings"
          value={String(estate.bindings.length)}
          hint="keyed by credential ownership"
        />
        <Stat
          label="Verified"
          value={String(estate.bindingsByStatus.verified ?? 0)}
          hint="provider-probe resolved"
        />
        <Stat
          label="Expired Routes"
          value={String(estate.routesByStatus.expired ?? 0)}
          hint="re-auth reattaches to same principal"
        />
      </StatRow>

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          name="estate-filter"
          autoComplete="off"
          spellCheck={false}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter providers, accounts, hosts…"
          aria-label="Filter providers, accounts, hosts"
          className="pl-9"
        />
      </div>

      <div className="space-y-3">
        {providers.map((provider) => (
          <ProviderCard key={provider.id} provider={provider} />
        ))}
        {providers.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No providers match “{filter}”.
          </p>
        ) : null}
      </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <CardTitle className="text-sm">Auth Bindings</CardTitle>
            <CardDescription className="text-xs">
              principals:{' '}
              <span translate="no">{estate.principals.join(', ') || 'unresolved'}</span>
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            caption="Auth bindings keyed by credential ownership"
            columns={[
              { key: 'provider', label: 'Provider' },
              { key: 'owner', label: 'Credential Owner', className: 'hidden md:table-cell' },
              { key: 'type', label: 'Auth Type', className: 'hidden lg:table-cell' },
              { key: 'account', label: 'External Account', className: 'hidden lg:table-cell' },
              { key: 'routes', label: 'Routes' },
              { key: 'status', label: 'Status' },
            ]}
            rows={estate.bindings
              .filter(
                (b) =>
                  !filter ||
                  b.provider.toLowerCase().includes(filter.trim().toLowerCase()) ||
                  b.hosts.some((h) => h.toLowerCase().includes(filter.trim().toLowerCase())),
              )
              .slice(0, 40)
              .map((b) => ({
                provider: (
                  <span className="font-medium" translate="no">
                    {b.provider}
                  </span>
                ),
                owner: (
                  <span className="text-xs" translate="no">
                    {b.credentialOwner}
                  </span>
                ),
                type: (
                  <span className="text-xs text-muted-foreground" translate="no">
                    {b.authType}
                  </span>
                ),
                account: (
                  <span className="block max-w-[14rem] truncate text-xs" translate="no">
                    {b.externalAccountId || '—'}
                  </span>
                ),
                routes: <span className="tabular-nums text-xs">{b.routeCount}</span>,
                status: <StatusBadge tone={bindingTone(b.status)}>{b.status}</StatusBadge>}))}
          />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        <CheckCircle2 className="mr-1 inline h-3 w-3" aria-hidden="true" />
        Observed routes are evidence, not authorization. Expired grants reattach to the same
        principal on re-auth — nothing is deleted or deduplicated.
      </p>
    </>
  )
}

export default ConnectedEcosystemView
