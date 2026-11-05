import { AuthShell } from "../../components/auth-shell";
import { PlatformHandoffSignIn } from "../../components/platform-handoff-sign-in";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstString(value: string | string[] | undefined): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? null;
  return null;
}

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const returnTo =
    firstString(params.next) ?? firstString(params.return) ?? firstString(params.returnTo);

  return (
    <AuthShell>
      <PlatformHandoffSignIn
        mode="sign-up"
        title="Create your SpineWorkspace account"
        subtitle="After verification you will continue in the workspace app."
        returnTo={returnTo}
      />
    </AuthShell>
  );
}
