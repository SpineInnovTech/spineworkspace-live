"use client"

import { SignInFlow } from "@descope/nextjs-sdk"
import Link from "next/link"
import { IntegrateWiseLogo } from "@/components/integratewise-logo"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex flex-col items-center gap-3">
        <Link href="/" aria-label="IntegrateWise Home">
          <IntegrateWiseLogo className="h-10 text-foreground" />
        </Link>
        <p className="text-sm text-muted-foreground">Sign in to your workspace</p>
      </div>

      <div className="w-full max-w-md">
        <SignInFlow redirectAfterSuccess="/dashboard" />
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        No account?{" "}
        <Link href="/signup" className="text-primary hover:underline">
          Sign up free
        </Link>
        {" · "}
        <Link href="/demo" className="text-primary hover:underline">
          Try demo
        </Link>
      </p>
    </div>
  )
}
