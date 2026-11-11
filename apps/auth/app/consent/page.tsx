import Link from "next/link";
import { Banner, Panel } from "@spineworkspace/one-access-ui";
import { SubPage } from "../../components/subpage";
import { identityAuthorityState, platformConsentUrl } from "../../lib/platform-entry";

export const dynamic = "force-dynamic";

const RECORDED_FIELDS = [
  ["Client", "The approved client the decision was made for."],
  ["Scopes", "The exact scope set the decision covers."],
  ["Decision", "granted, denied or revoked — revocation is a new record, never an edit."],
  ["Policy version", "The policy snapshot the decision was made under."],
  ["Audit row", "An append-only membership_audit entry with the correlation id."],
] as const;

/**
 * Host consent.
 *
 * Consent is recorded by the tenants service against a verified principal, so
 * this portal cannot display a history without a session. It explains the
 * record and forwards to the surface that holds the session rather than
 * rendering sample decisions as if they were real.
 */
export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = identityAuthorityState();
  const params = await searchParams;
  const next =
    typeof params.next === "string"
      ? params.next
      : typeof params.returnTo === "string"
        ? params.returnTo
        : null;

  return (
    <SubPage
      title="Host consent"
      description="Consent decisions are recorded per verified principal, client and policy version."
    >
      <div className="flex max-w-2xl flex-col gap-4">
        {state.configured ? (
          <Panel
            title="Review your recorded consent"
            description="Inspect or revoke your current access in the Platform Console. A link does not grant consent."
          >
            <a
              href={platformConsentUrl(next)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Open consent in the workspace
            </a>
          </Panel>
        ) : (
          <Banner variant="warning" title="Sign-in is not configured in this environment">
            Consent is bound to a verified identity, and the identity authority is not bound here.
            No consent history can be shown.
          </Banner>
        )}

        <Panel
          title="What a consent record contains"
          description="Each decision is append-only evidence, not a mutable setting."
        >
          <dl className="flex flex-col gap-3">
            {RECORDED_FIELDS.map(([term, description]) => (
              <div key={term} className="flex flex-col gap-0.5">
                <dt className="text-sm font-medium text-foreground">{term}</dt>
                <dd className="text-sm leading-6 text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <p className="text-xs leading-5 text-muted-foreground">
          This portal holds no session, so it does not display consent history.{" "}
          <Link href="/login" className="text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>{" "}
          to review your own decisions in the workspace.
        </p>
      </div>
    </SubPage>
  );
}
