'use client';

import React, { useState } from 'react';
import CapabilityShell from '@/components/capability-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/**
 * Capabilities Dashboard
 * Homepage showing available capabilities, filtered by role
 * Demonstrates capability execution with different states
 */

interface AvailableCapability {
  id: string;
  name: string;
  description: string;
  domain: 'revenue' | 'csm' | 'finance' | 'operations' | 'people' | 'product';
  roles: string[];
  icon: string;
}

const AVAILABLE_CAPABILITIES: AvailableCapability[] = [
  {
    id: 'sell-deal',
    name: 'Sell Deal',
    description: 'Close a sales opportunity and create order',
    domain: 'revenue',
    roles: ['sales-rep', 'sales-manager'],
    icon: '💰',
  },
  {
    id: 'monitor-health',
    name: 'Monitor Customer Health',
    description: 'Assess customer health and identify risks or opportunities',
    domain: 'csm',
    roles: ['csm', 'csm-manager'],
    icon: '💚',
  },
  {
    id: 'collect-payment',
    name: 'Collect Payment',
    description: 'Process payment collection and update AR',
    domain: 'finance',
    roles: ['finance-analyst', 'finance-manager'],
    icon: '💳',
  },
];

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
  const [selectedCapability, setSelectedCapability] = useState<string | null>(null);
  const [executionState, setExecutionState] = useState<'pending' | 'ai_processing' | 'human_review' | 'completed'>('pending');
  const [showAiRecommendation, setShowAiRecommendation] = useState(false);

  const handleExecute = () => {
    setExecutionState('ai_processing');
    // Simulate AI processing
    setTimeout(() => {
      setShowAiRecommendation(true);
      setExecutionState('human_review');
    }, 2000);
  };

  const handleApprove = () => {
    setExecutionState('completed');
  };

  const selectedCap = AVAILABLE_CAPABILITIES.find((c) => c.id === selectedCapability);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Capabilities</h1>
        <p className="text-muted-foreground">
          View and execute organizational capabilities. Each capability is an AI-powered workflow that adapts to your role and context.
        </p>
      </div>

      {selectedCapability && selectedCap ? (
        // Capability Detail View
        <div className="space-y-6">
          <Button variant="outline" onClick={() => setSelectedCapability(null)}>
            ← Back to Capabilities
          </Button>

          <CapabilityShell
            capabilityId={selectedCap.id}
            capabilityName={selectedCap.name}
            capabilityDescription={selectedCap.description}
            domain={selectedCap.domain}
            state={executionState as 'pending' | 'ai_processing' | 'human_review' | 'executing' | 'completed' | 'failed'}
            currentStep={executionState === 'ai_processing' ? 'assess-fit' : executionState === 'human_review' ? 'review' : undefined}
            entityName="Acme Corp"
            entityData={MOCK_ENTITY_DATA['Acme Corp']}
            signals={MOCK_SIGNALS}
            aiRecommendation={
              showAiRecommendation
                ? {
                    text: 'Based on high engagement signals and expansion opportunity, recommend proceeding with deal close. Customer shows strong product adoption and team expansion signals.',
                    confidence: 0.87,
                    reasoning:
                      'Engagement score (72/100) is above baseline. Opportunity score (85/100) indicates strong expansion potential. Risk score (25/100) is acceptable.',
                  }
                : undefined
            }
            onExecute={handleExecute}
            onApprove={handleApprove}
            onReject={() => setExecutionState('pending')}
          />
        </div>
      ) : (
        // Capability List View
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {AVAILABLE_CAPABILITIES.map((capability) => (
            <Card
              key={capability.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedCapability(capability.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{capability.icon}</span>
                      <CardTitle className="text-lg">{capability.name}</CardTitle>
                    </div>
                    <CardDescription className="line-clamp-2">{capability.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Domain</p>
                  <Badge variant="outline" className="capitalize">
                    {capability.domain}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Available for</p>
                  <div className="flex flex-wrap gap-1">
                    {capability.roles.map((role) => (
                      <Badge key={role} variant="secondary" className="text-xs">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button className="w-full bg-brand hover:bg-brand-dark mt-2" size="sm">
                  Execute
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Info card about Capability Fabric */}
      <Card className="border-l-4 border-l-brand bg-brand/5">
        <CardHeader>
          <CardTitle className="text-lg">About Capabilities</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Capabilities are AI-powered workflows that execute across your organization. Each capability:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>
              Adapts to your role: same capability executes differently for managers vs individual contributors
            </li>
            <li>
              Follows the OODA loop: observe context, orient with signals, decide with AI, act through execution
            </li>
            <li>
              Learns from feedback: human decisions improve AI recommendations over time
            </li>
            <li>
              Integrates with systems: automatically updates CRM, ERP, and other business systems
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
