import { redirect } from 'next/navigation';

export default function OnboardingPage() {
  // Redirect to step 1: email verification
  redirect('/onboarding/email-verification');
}
