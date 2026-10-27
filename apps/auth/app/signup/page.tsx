import { AuthShell } from "../../components/auth-shell";
import { PlatformHandoffSignIn } from "../../components/platform-handoff-sign-in";

export default function SignupPage() {
  return (
    <AuthShell>
      <PlatformHandoffSignIn
        flowId="sign-up-or-in"
        title="Create your SpineWorkspace account"
        subtitle="After verification you will continue in the workspace app."
      />
    </AuthShell>
  );
}
