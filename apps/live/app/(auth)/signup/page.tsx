'use client';

import Link from 'next/link';
import { Descope } from '@descope/nextjs-sdk';

export default function SignupPage() {
  const handleSuccess = (e: any) => {
    document.cookie = `iw_session=1; path=/; max-age=86400; SameSite=Lax`;
    const token = e?.detail?.token || e?.detail?.sessionToken;
    if (token) {
      localStorage.setItem('iw_at', token);
    }
    window.location.href = '/onboarding';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="text-slate-600 mt-2">Start your free trial — no credit card required</p>
      </div>

      <Descope
        flowId="sign-up-or-in"
        theme="light"
        onSuccess={handleSuccess}
        onError={(err) => console.error('[Signup] Descope error:', err)}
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
