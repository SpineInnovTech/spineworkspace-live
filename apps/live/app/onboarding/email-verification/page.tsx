'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowRight, Mail, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function EmailVerificationPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate sending verification code
    setTimeout(() => {
      setVerified(true);
      setLoading(false);
    }, 1500);
  };

  if (verified) {
    return (
      <Card className="p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Email verified!</h2>
        <p className="text-slate-600 mb-8">Your email address has been confirmed.</p>
        <Button onClick={() => router.push('/onboarding/organization')} size="lg" className="w-full">
          Next: Create Organization <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Verify your email</h2>
          <p className="text-slate-600 mt-2">We&apos;ll send a verification code to confirm your email address</p>
        </div>

        <form onSubmit={handleSendCode} className="space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <div className="relative mt-2">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send verification code'}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Already verified?{' '}
          <Link href="/onboarding/organization" className="text-blue-600 hover:text-blue-700 font-medium">
            Continue
          </Link>
        </p>
      </div>
    </Card>
  );
}
