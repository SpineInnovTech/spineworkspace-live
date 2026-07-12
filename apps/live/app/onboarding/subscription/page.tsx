'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Starter',
    price: '$99',
    period: 'month',
    description: 'Perfect for small teams',
    features: ['Up to 5 users', '3 integrations', 'Basic AI', 'Email support'],
    popular: false,
  },
  {
    name: 'Professional',
    price: '$299',
    period: 'month',
    description: 'For growing businesses',
    features: ['Up to 50 users', 'Unlimited integrations', 'Advanced AI', 'Priority support', 'Custom workflows'],
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'contact',
    description: 'For large organizations',
    features: ['Unlimited users', 'All integrations', 'White-label AI', '24/7 phone support', 'Custom SLA'],
    popular: false,
  },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const [selected, setSelected] = useState('Professional');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/auth-setup');
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Select your plan</h2>
        <p className="text-slate-600 mt-2">Choose the right plan for your team</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              'p-6 cursor-pointer transition-all border-2',
              selected === plan.name
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200 hover:border-blue-300'
            )}
            onClick={() => setSelected(plan.name)}
          >
            {plan.popular && (
              <Badge className="mb-4 bg-blue-600">Most popular</Badge>
            )}
            
            <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
            <p className="text-slate-600 text-sm mt-1">{plan.description}</p>
            
            <div className="mt-4">
              <div className="flex items-baseline">
                <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                <span className="text-slate-600 ml-2">/{plan.period}</span>
              </div>
            </div>

            <div className="space-y-3 mt-6">
              {plan.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-slate-700">{feature}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Button size="lg" className="w-full" onClick={handleNext} disabled={loading}>
        {loading ? 'Processing...' : 'Continue'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
