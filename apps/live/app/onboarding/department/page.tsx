'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TrendingUp, Users, Briefcase, Workflow, BarChart3, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const departments = [
  { name: 'Sales', icon: TrendingUp, description: 'Lead management & deals' },
  { name: 'Customer Success', icon: Users, description: 'Account health & retention' },
  { name: 'Finance', icon: Briefcase, description: 'Billing & reporting' },
  { name: 'Operations', icon: Workflow, description: 'Process & automation' },
  { name: 'Executive', icon: BarChart3, description: 'Strategic overview' },
  { name: 'Support', icon: Zap, description: 'Ticket management' },
];

export default function DepartmentPage() {
  const router = useRouter();
  const [selected, setSelected] = useState('Sales');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/business-goals');
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">What's your primary department?</h2>
        <p className="text-slate-600 mt-2">We'll customize your workspace for your role</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {departments.map((dept) => {
          const Icon = dept.icon;
          return (
            <Card
              key={dept.name}
              className={cn(
                'p-6 cursor-pointer transition-all border-2',
                selected === dept.name
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-300'
              )}
              onClick={() => setSelected(dept.name)}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{dept.name}</h3>
                  <p className="text-slate-600 text-sm mt-1">{dept.description}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Button size="lg" className="w-full" onClick={handleNext} disabled={loading}>
        {loading ? 'Continuing...' : 'Next: Business Goals'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
