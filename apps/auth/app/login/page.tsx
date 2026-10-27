import { AuthShell } from "../../components/auth-shell";
import { PlatformHandoffSignIn } from "../../components/platform-handoff-sign-in";

export default function LoginPage() {
  return (
    <AuthShell>
      <PlatformHandoffSignIn
        title="Sign in to SpineWorkspace"
        subtitle="One Access verifies your identity, then returns you to the workspace app."
      />
    </AuthShell>
  );
}
