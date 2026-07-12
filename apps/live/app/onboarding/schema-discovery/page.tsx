'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SchemaDiscoveryPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(45);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/entity-mapping');
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Discovering schemas</h2>
        <p className="text-slate-600 mt-2">We&apos;re analyzing your connected systems</p>
      </div>

      <Card className="p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-900">Salesforce</span>
            <span className="text-sm text-slate-600">Discovered 47 objects</span>
          </div>
          <Progress value={100} className="h-2" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-900">Overall Discovery</span>
            <span className="text-sm text-slate-600">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
          <Zap className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-900">
            <strong>Schema Discovery</strong>: We&apos;re reading API specs, analyzing object definitions, and building relationships between your systems.
          </p>
        </div>
      </Card>

      <Button size="lg" className="w-full" onClick={handleNext} disabled={loading}>
        {loading ? 'Processing...' : 'Next: Entity Mapping'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
