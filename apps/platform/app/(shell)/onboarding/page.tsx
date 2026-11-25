import { redirect } from "next/navigation";

/**
 * The Platform console does not start with onboarding (founder decision, 2026-11-25).
 * Onboarding lives only in the Human Workbench (`apps/web`). The console opens for
 * a verified organization owner (founder) or admin, who lands on the console home.
 */
export default function OnboardingPage() {
  redirect("/");
}
