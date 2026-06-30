"use client"

import { SignIn } from "@clerk/nextjs"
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

      <SignIn
        routing="hash"
        signUpUrl="/signup"
        fallbackRedirectUrl="/dashboard"
        appearance={{
          elements: {
            rootBox: "w-full max-w-md",
            card: "shadow-sm border border-border rounded-xl bg-card",
            headerTitle: "text-foreground font-semibold",
            headerSubtitle: "text-muted-foreground",
            socialButtonsBlockButton:
              "border border-border bg-background text-foreground hover:bg-muted transition-colors",
            formButtonPrimary:
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors",
            footerActionLink: "text-primary hover:text-primary/80",
            formFieldInput:
              "border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-primary",
            formFieldLabel: "text-foreground",
            dividerLine: "bg-border",
            dividerText: "text-muted-foreground",
            identityPreviewText: "text-foreground",
            identityPreviewEditButton: "text-primary",
          },
        }}
      />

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
