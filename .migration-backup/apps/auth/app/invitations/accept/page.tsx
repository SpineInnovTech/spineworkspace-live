import Link from "next/link";
import { Banner, Panel } from "@spineworkspace/one-access-ui";
import { AuthShell } from "../../../components/auth-shell";
import {
  identityAuthorityState,
  platformInvitationUrl,
  platformSignInUrl,
} from "../../../lib/platform-entry";

export const dynamic = "force-dynamic";
export const metadata = { referrer: "no-referrer" as const };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstString(value: string | string[] | undefined): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? null;
  return null;
}

/**
 * Invitation entry.
 *
 * Acceptance is a server decision: the tenants service binds the verified
 * principal to the invited membership and writes an audit row. The token alone
 * is never authority, so this surface only forwards a verified session to the
 * platform, which completes acceptance.
 */
export default async function InvitationAcceptPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const token = firstString(params.token)?.trim() ?? "";
  const returnTo = firstString(params.next) ?? firstString(params.return);
  const state = identityAuthorityState();

  return (
    <AuthShell>
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-foreground text-balance">
            Accept your invitation
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Accepting binds your verified identity to the invited membership. The invitation link on
            its own does not grant access.
          </p>
        </div>

        {!token ? (
          <Banner variant="destructive" title="This link is missing its invitation token">
            Open the invitation link from your email again, or ask an administrator for a new one.
          </Banner>
        ) : !state.configured ? (
          <Banner variant="warning" title="Sign-in is not configured in this environment">
            An invitation can only be accepted by a verified identity, and the identity authority is
            not bound here. Acceptance stays unavailable until an operator binds it.
          </Banner>
        ) : (
          <Panel
            title="Verify your identity to continue"
            description="You will sign in, then return to complete acceptance in the workspace."
          >
            <a
              href={platformInvitationUrl(token, returnTo)}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Continue to sign in
            </a>
          </Panel>
        )}

        <p className="text-xs leading-5 text-muted-foreground">
          <Link
            href={platformSignInUrl(returnTo)}
            className="text-primary underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
