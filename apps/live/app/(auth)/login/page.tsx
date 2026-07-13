'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

const DESCOPE_PROJECT_ID = process.env.NEXT_PUBLIC_Auth_DESCOPE_PROJECT_ID!;

export default function LoginPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!containerRef.current || mountedRef.current === false) return;

    // Import the web component
    import('@descope/web-component').then(() => {
      if (!containerRef.current || !mountedRef.current) return;

      // Create the Descope element
      const descopeEl = document.createElement('descope-wc');
      descopeEl.setAttribute('project-id', DESCOPE_PROJECT_ID);
      descopeEl.setAttribute('flow-id', 'sign-in');

      // Listen for success
      descopeEl.addEventListener('success', (e: any) => {
        if (!mountedRef.current) return;
        const token = e?.detail?.token || e?.detail?.sessionToken;
        if (token) {
          document.cookie = `iw_session=1; path=/; max-age=86400; SameSite=Lax`;
          localStorage.setItem('iw_at', token);
          const redirectParam = searchParams.get('redirect');
          router.push(redirectParam || '/dashboard');
        }
      });

      // Listen for error
      descopeEl.addEventListener('error', (e: any) => {
        if (!mountedRef.current) return;
        console.error('[Login] Descope error:', e);
        setError(e?.detail?.message || 'Authentication failed. Please try again.');
      });

      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(descopeEl);
    });

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [searchParams, router]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="text-slate-600 mt-2">Sign in to your IntegrateWise workspace</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div ref={containerRef} className="min-h-[400px]" />

      <div className="text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-medium">
          Sign up
        </Link>
      </div>
    </div>
  );
}
