import { Banner, Panel } from '@integratewise/one-access-ui'
import { ShieldCheck, Lock, Eye, FileKey } from 'lucide-react'
import { SubPage } from '../../components/subpage'

const posture = [
  {
    icon: Lock,
    title: 'No credential sharing',
    body: 'Provider connections remain owned by the host. Clients receive signed, expiring scoped grants only.',
  },
  {
    icon: FileKey,
    title: 'Scoped JWT grants',
    body: 'Every grant carries explicit scope, audience, and expiry. Nothing is issued without consent.',
  },
  {
    icon: Eye,
    title: 'Open-redirect protection',
    body: 'Only registered redirect URIs are honored. Unknown or mismatched destinations are blocked.',
  },
  {
    icon: ShieldCheck,
    title: 'Approved client registry',
    body: 'Clients must be registered and approved before they can request access on behalf of users.',
  },
]

export default function SecurityPage() {
  return (
    <SubPage
      title="Security posture"
      description="How the central portal protects users, providers, and client applications."
    >
      <div className="flex flex-col gap-6">
        <Banner variant="policy" title="Zero-credential-access model">
          The One Access Network never hands provider credentials to client
          applications. Access is brokered through scoped, auditable, expiring
          grants.
        </Banner>
        <div className="grid gap-4 sm:grid-cols-2">
          {posture.map((p) => {
            const Icon = p.icon
            return (
              <Panel key={p.title}>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{p.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground leading-6">
                      {p.body}
                    </p>
                  </div>
                </div>
              </Panel>
            )
          })}
        </div>
      </div>
    </SubPage>
  )
}
