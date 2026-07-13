'use client';

import React, { useState, useEffect, useCallback } from 'react';
import CapabilityShell from '@/components/capability-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { getPlatformClient, type CapabilityEntry } from '@/lib/platform-client';

const MOCK_ENTITY_DATA = {
  'Acme Corp': {
    industry: 'Technology',
    employees: '5,000',
    arr: '$250,000',
    customer_since: 'Jan 2023',
  },
};

const MOCK_SIGNALS = {
  engagement: { score: 72, trend: 'improving' as const },
  risk: { score: 25, trend: 'stable' as const },
  opportunity: { score: 85, trend: 'improving' as const },
};

export default function CapabilitiesPage() {
  const [capabilities, setCapabilities] = useState<CapabilityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCapability, setSelectedCapability] = useState<string | null>(null);
  const [executionState, setExecutionState] = useState<'pending' | 'ai_processing' | 'human_review' | 'completed'>('pending');
  const [showAiRecommendation, setShowAiRecommendation] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const data = await client.capabilities.listCapabilities();
      setCapabilities(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load capabilities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleExecute = () => {
    setExecutionState('ai_processing');
    setTimeout(() => {
      setShowAiRecommendation(true);
      setExecutionState('human_review');
    }, 2000);
  };

  const handleApprove = () => {
    setExecutionState('completed');
  };

  const selectedCap = capabilities.find((c) => c.id === selectedCapability);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Capabilities</h1>
          <p className="text-muted-foreground">View and execute organizational capabilities.</p>
        </div>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardHeader className="pb-3 space-y-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-full" />
            </CardHeader><CardContent className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-8 w-full" />
            </CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Capabilities</h1>
          <p className="text-muted-foreground">View and execute organizational capabilities.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-2 text-destructive">
              <AlertCircle className="h-8 w-8" />
              <p className="text-sm font-medium">{error}</p>
              <button onClick={load} className="text-sm underline text-muted-foreground hover:text-foreground">Retry</button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Capabilities</h1>
        <p className="text-muted-foreground">
          View and execute organizational capabilities. Each capability is an AI-powered workflow that adapts to your role and context.
        </p>
      </div>

      {selectedCapability && selectedCap ? (
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setSelectedCapability(null)}>
            ← Back to Capabilities
          </Button>

          <CapabilityShell
            capabilityId={selectedCap.id}
            capabilityName={selectedCap.name}
            capabilityDescription={selectedCap.description}
            domain={selectedCap.domain as 'revenue' | 'csm' | 'finance' | 'operations' | 'people' | 'product'}
            state={executionState as 'pending' | 'ai_processing' | 'human_review' | 'executing' | 'completed' | 'failed'}
            currentStep={executionState === 'ai_processing' ? 'assess-fit' : executionState === 'human_review' ? 'review' : undefined}
            entityName="Acme Corp"
            entityData={MOCK_ENTITY_DATA['Acme Corp']}
            signals={MOCK_SIGNALS}
            aiRecommendation={
              showAiRecommendation
                ? {
                    text: 'Based on high engagement signals and expansion opportunity, recommend proceeding with deal close.',
                    confidence: 0.87,
                    reasoning: 'Engagement score (72/100) is above baseline. Opportunity score (85/100) indicates strong expansion potential.',
                  }
                : undefined
            }
            onExecute={handleExecute}
            onApprove={handleApprove}
            onReject={() => setExecutionState('pending')}
          />
        </div>
      ) : capabilities.length === 0 ? (
        <EmptyState variant="no-results" title="No capabilities" description="No capabilities registered yet." />
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((capability) => (
            <Card
              key={capability.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedCapability(capability.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{capability.name}</CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">{capability.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Domain</p>
                  <Badge variant="outline" className="capitalize">{capability.domain}</Badge>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Version</p>
                  <Badge variant="secondary">{capability.version}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={capability.enabled ? 'default' : 'outline'}>{capability.enabled ? 'Enabled' : 'Disabled'}</Badge>
                  {capability.requires_approval && <Badge variant="secondary">Requires Approval</Badge>}
                </div>
                <Button className="w-full mt-2" size="sm" disabled={!capability.enabled}>
                  Execute
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="border-l-4 border-l-brand bg-brand/5">
        <CardHeader>
          <CardTitle className="text-lg">About Capabilities</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>Capabilities are AI-powered workflows that execute across your organization.</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Adapts to your role: same capability executes differently for managers vs individual contributors</li>
            <li>Follows the OODA loop: observe context, orient with signals, decide with AI, act through execution</li>
            <li>Learns from feedback: human decisions improve AI recommendations over time</li>
            <li>Integrates with systems: automatically updates CRM, ERP, and other business systems</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
