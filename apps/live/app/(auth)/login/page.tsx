'use client';

import { SignIn } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="text-slate-600 mt-2">Sign in to your IntegrateWise workspace</p>
      </div>

      <SignIn 
        routing="path" 
        path="/login" 
        signUpUrl="/signup"
        fallbackRedirectUrl="/dashboard"
      />

      <div className="text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-medium">
          Sign up
        </Link>
      </div>
    </div>
  );
}
