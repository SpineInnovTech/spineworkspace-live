/**
 * /onboarding page
 * 
 * Entry point for new user onboarding.
 * Called after OAuth callback if user is new to tenant.
 * 
 * Flow: OAuth → /onboarding → wizard → /workspace/{domain}/{view}
 */

import { redirect } from "next/navigation"
import { stackServerApp } from "@/stack/server"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"

export const metadata = {
  title: "Onboarding | IntegrateWise OS",
  description: "Set up your IntegrateWise workspace",
}

export default async function OnboardingPage() {
  const user = await stackServerApp.getUser()

  if (!user) {
    redirect("/login")
  }

  // Check if user already completed onboarding
  // TODO: Query from D1 to check onboarding_completed_at
  const isNewUser = true

  if (!isNewUser) {
    redirect("/workspace")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <OnboardingWizard isNewUser={isNewUser} initialStep={1} />
    </div>
  )
}
