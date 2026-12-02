import { redirectToDomainWorkbench } from "@/lib/domain-workbench-redirect";

/** Technical onboarding stays on the domain workbench, not this console. */
export default function TechnicalOnboardingPage() {
  redirectToDomainWorkbench();
}
