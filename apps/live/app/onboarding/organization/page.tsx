'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { ArrowRight, Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function OrganizationPage() {
  const router = useRouter();
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/profile');
    }, 500);
  };

  return (
    <Card className="p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Create your organization</h2>
          <p className="text-slate-600 mt-2">This is your primary workspace in IntegrateWise</p>
        </div>

        <form onSubmit={handleNext} className="space-y-4">
          <div>
            <Label htmlFor="org-name">Organization name</Label>
            <div className="relative mt-2">
              <Building2 className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <Input
                id="org-name"
                placeholder="Acme Corporation"
                className="pl-10"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                required
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Next: Profile'} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
