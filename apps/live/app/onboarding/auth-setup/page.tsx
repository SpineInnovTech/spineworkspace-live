'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Check, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const authMethods = [
  {
    name: 'Email & Password',
    description: 'Basic authentication with email',
    features: ['Email verification', 'Password reset', 'Session management'],
    selected: true,
  },
  {
    name: 'SSO (SAML)',
    description: 'Enterprise single sign-on',
    features: ['SAML 2.0 support', 'User auto-provisioning', 'RBAC mapping'],
    selected: false,
  },
  {
    name: 'OAuth 2.0',
    description: 'Connect via external providers',
    features: ['Google, Microsoft, GitHub', 'User federation', 'MFA support'],
    selected: false,
  },
];

export default function AuthSetupPage() {
  const router = useRouter();
  const [selected, setSelected] = useState('Email & Password');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/department');
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Set up authentication</h2>
        <p className="text-slate-600 mt-2">Choose how your team will sign in to IntegrateWise</p>
      </div>

      <div className="space-y-4">
        {authMethods.map((method) => (
          <Card
            key={method.name}
            className={cn(
              'p-6 cursor-pointer transition-all border-2',
              selected === method.name
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200 hover:border-blue-300'
            )}
            onClick={() => setSelected(method.name)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{method.name}</h3>
                  {method.selected && (
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      Recommended
                    </Badge>
                  )}
                </div>
                <p className="text-slate-600 text-sm mt-1">{method.description}</p>
                
                <div className="flex flex-wrap gap-2 mt-3">
                  {method.features.map((feature, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="ml-4">
                <div className={cn(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  selected === method.name
                    ? 'border-blue-600 bg-blue-600'
                    : 'border-slate-300'
                )}>
                  {selected === method.name && (
                    <Check className="h-3 w-3 text-white" />
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button size="lg" className="w-full" onClick={handleNext} disabled={loading}>
        {loading ? 'Continuing...' : 'Next: Department & Role'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
