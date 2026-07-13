'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Descope } from '@descope/nextjs-sdk';

export default function LoginPage() {
  const searchParams = useSearchParams();

  const handleSuccess = (e: any) => {
    document.cookie = `iw_session=1; path=/; max-age=86400; SameSite=Lax`;
    const token = e?.detail?.token || e?.detail?.sessionToken;
    if (token) {
      localStorage.setItem('iw_at', token);
    }
    const redirectParam = searchParams.get('redirect');
    window.location.href = redirectParam || '/dashboard';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="text-slate-600 mt-2">Sign in to your IntegrateWise workspace</p>
      </div>

      <Descope
        flowId="sign-up-or-in"
        theme="light"
        onSuccess={handleSuccess}
        onError={(err) => console.error('[Login] Descope error:', err)}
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
