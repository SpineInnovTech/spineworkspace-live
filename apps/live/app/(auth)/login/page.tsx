'use client';

import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';
import { clerkAppearance } from '@/lib/clerk-appearance';

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Welcome back</h1>
        <p className="mt-1 text-muted-foreground">Sign in to your IntegrateWise workspace</p>
      </div>

      <SignIn
        routing="path"
        path="/login"
        signUpUrl="/signup"
        fallbackRedirectUrl="/workbench"
        appearance={clerkAppearance}
      />

      <div className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-medium text-primary hover:text-primary/80">
          Sign up
        </Link>
      </div>
    </div>
  );
}
