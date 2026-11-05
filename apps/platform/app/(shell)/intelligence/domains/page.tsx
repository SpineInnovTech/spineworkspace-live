import { Banner, CANONICAL_DOMAINS, DomainPackRow, SourceStamp } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";

/**
 * Domain Intelligence — 13 canonical packs as rows. Permitted / not permitted
 * and the user's role per domain come from One Access. Until that claim is
 * published every pack reads "not configured" and binds nothing.
 */
export default function DomainIntelligencePage() {
  return (
    <ConsolePage route="/intelligence/domains" description="One Twin binds the packs your role permits.">
      <div className="flex flex-col gap-3">
        <Banner variant="info" title="Per-domain roles not yet resolved">
          Requires <span className="font-mono">one-access.domain-roles</span>. Rows show the
          canonical pack names exactly; state and role appear once the claim is bound.
        </Banner>
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center gap-3 border-b border-border px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span className="w-48 shrink-0">Domain pack</span>
            <span className="w-[108px] shrink-0">State</span>
            <span className="w-28 shrink-0">Your role</span>
            <span className="flex-1">Binds at this role</span>
          </div>
          {CANONICAL_DOMAINS.map((d) => (
            <DomainPackRow
              key={d.id}
              domainId={d.id}
              state="not-configured"
              binds="agents · workflows · capabilities — pending role resolution"
            />
          ))}
        </div>
        <SourceStamp
          source={{
            name: "docs/canonical/DOMAIN-SHELL-IA-FULL-PARITY-V2",
            contract: "canonical domain list · roles unbound",
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
