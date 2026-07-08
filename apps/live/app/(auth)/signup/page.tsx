'use client';

import { SignUp } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="text-slate-600 mt-2">Join IntegrateWise to start building your unified workspace</p>
      </div>

      <SignUp 
        routing="path" 
        path="/signup" 
        signInUrl="/login"
        fallbackRedirectUrl="/onboarding"
      />

      <div className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
          Sign in
        </Link>
      </div>
    </div>
  );
}
