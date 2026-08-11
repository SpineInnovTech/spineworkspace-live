import { AuthShell } from "../components/auth-shell";
import { SignInFlow } from "../components/sign-in-flow";

export default function AuthPage() {
  return (
    <AuthShell>
      <SignInFlow />
    </AuthShell>
  );
}
