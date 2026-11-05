import { AuthShell } from "../components/auth-shell";
import { PlatformHandoffSignIn } from "../components/platform-handoff-sign-in";

export const dynamic = "force-dynamic";

export default function AuthPage() {
  return (
    <AuthShell>
      <PlatformHandoffSignIn
        title="One Access"
        subtitle="Central identity for every approved SpineWorkspace surface."
      />
    </AuthShell>
  );
}
