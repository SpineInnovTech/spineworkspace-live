"use client"

import { SignUpFlow } from "@descope/nextjs-sdk"
import Link from "next/link"
import { IntegrateWiseLogo } from "@/components/integratewise-logo"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex flex-col items-center gap-3">
        <Link href="/" aria-label="IntegrateWise Home">
          <IntegrateWiseLogo className="h-10 text-foreground" />
        </Link>
        <p className="text-sm text-muted-foreground">Create your workspace</p>
      </div>

      <div className="w-full max-w-md">
        <SignUpFlow redirectAfterSuccess="/onboarding" />
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Sign in
        </Link>
        {" · "}
        <Link href="/demo" className="text-primary hover:underline">
          Try demo
        </Link>
      </p>
    </div>
  )
}
