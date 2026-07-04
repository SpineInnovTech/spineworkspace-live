"use client"

import { SignUpFlow } from "@descope/nextjs-sdk"
import Link from "next/link"
import { IntegrateWiseLogo } from "@/components/integratewise-logo"

const descopeProjectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID
const hasDescopeConfig = descopeProjectId && descopeProjectId.trim() !== ""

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
        {hasDescopeConfig ? (
          <SignUpFlow redirectAfterSuccess="/onboarding" />
        ) : (
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-center">
            <p className="text-sm text-yellow-800">
              <strong>Auth not configured</strong>
            </p>
            <p className="mt-2 text-xs text-yellow-700">
              Please configure <code className="font-mono">NEXT_PUBLIC_DESCOPE_PROJECT_ID</code> to enable sign up.
            </p>
            <Link
              href="/demo"
              className="mt-3 inline-block rounded bg-yellow-600 px-4 py-2 text-sm text-white hover:bg-yellow-700"
            >
              Try demo instead
            </Link>
          </div>
        )}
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
