import { AuthShell } from "../../components/auth-shell";
import { PlatformHandoffSignIn } from "../../components/platform-handoff-sign-in";

export default function SignupPage() {
  return (
    <AuthShell>
      <PlatformHandoffSignIn
        mode="sign-up"
        title="Create your SpineWorkspace account"
        subtitle="After verification you will continue in the workspace app."
      />
    </AuthShell>
  );
}
