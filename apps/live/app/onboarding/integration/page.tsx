'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

const connectors = [
  { name: 'Salesforce', category: 'CRM', logo: '🔵' },
  { name: 'HubSpot', category: 'CRM', logo: '🟠' },
  { name: 'Microsoft Dynamics', category: 'CRM', logo: '🟦' },
  { name: 'SAP', category: 'ERP', logo: '🔷' },
  { name: 'Oracle', category: 'ERP', logo: '🔴' },
  { name: 'NetSuite', category: 'ERP', logo: '🟡' },
  { name: 'Slack', category: 'Communication', logo: '🟪' },
  { name: 'Microsoft Teams', category: 'Communication', logo: '🔹' },
  { name: 'Google Workspace', category: 'Productivity', logo: '🎨' },
  { name: 'Microsoft 365', category: 'Productivity', logo: '📁' },
  { name: 'Stripe', category: 'Payments', logo: '💳' },
  { name: 'AWS', category: 'Infrastructure', logo: '☁️' },
];

export default function IntegrationPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(['Salesforce']);
  const [loading, setLoading] = useState(false);

  const toggleConnector = (name: string) => {
    setSelected((prev) =>
      prev.includes(name)
        ? prev.filter((c) => c !== name)
        : [...prev, name]
    );
  };

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/schema-discovery');
    }, 500);
  };

  const categories = Array.from(new Set(connectors.map((c) => c.category)));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Connect your systems</h2>
        <p className="text-slate-600 mt-2">Select the tools you want to integrate (optional)</p>
      </div>

      {categories.map((category) => (
        <div key={category} className="space-y-3">
          <h3 className="font-semibold text-slate-900 text-sm uppercase tracking-wide">{category}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {connectors
              .filter((c) => c.category === category)
              .map((connector) => (
                <Card
                  key={connector.name}
                  className="p-4 cursor-pointer border-2 transition-all hover:border-blue-400"
                  onClick={() => toggleConnector(connector.name)}
                >
                  <div className={`flex items-center gap-3 ${
                    selected.includes(connector.name)
                      ? 'opacity-100'
                      : 'opacity-60'
                  }`}>
                    <span className="text-2xl">{connector.logo}</span>
                    <span className="font-medium text-sm text-slate-900">{connector.name}</span>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      ))}

      <Button size="lg" className="w-full" onClick={handleNext} disabled={loading}>
        {loading ? 'Continuing...' : `Next: Schema Discovery${selected.length > 0 ? ` (${selected.length} selected)` : ''}`} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
