import Link from "next/link";
import { KeyRound } from "lucide-react";

/** Key issuance stays unavailable until a durable, scoped lifecycle owner exists. */
export function ApiKeysPanel() {
  return (
    <section
      className="rounded-lg border border-border bg-card p-4"
      aria-labelledby="api-key-status"
    >
      <div className="flex items-center gap-2">
        <KeyRound className="size-4 text-muted-foreground" aria-hidden />
        <h2 id="api-key-status" className="text-sm font-medium">
          API key management is unavailable
        </h2>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Keys cannot be issued, listed, or revoked here yet. Earlier preview keys are not supported
        credentials for the platform.
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Connect a frontend using the signed-in user&apos;s session. The platform checks their
        workspace membership and permissions for each request. Shared machine credentials require a
        supported key lifecycle before they can be enabled.
      </p>
      <Link
        href="/developers"
        className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
      >
        View frontend integration contracts
      </Link>
    </section>
  );
}
