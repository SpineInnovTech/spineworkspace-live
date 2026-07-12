'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

/**
 * Capability Shell
 * Generic component for displaying and executing any capability
 * Adapts to different workflow states: pending → AI → human → execution → completed
 */

export interface CapabilityShellProps {
  // Capability metadata
  capabilityId: string;
  capabilityName: string;
  capabilityDescription: string;
  domain: 'revenue' | 'csm' | 'finance' | 'operations' | 'people' | 'product';

  // Execution state
  state: 'pending' | 'ai_processing' | 'human_review' | 'executing' | 'completed' | 'failed';
  currentStep?: string;

  // Context data
  entityName: string;
  entityData?: Record<string, any>;
  signals?: Record<string, { score: number; trend: 'improving' | 'stable' | 'declining' }>;

  // AI recommendation (if state is human_review)
  aiRecommendation?: {
    text: string;
    confidence: number;
    reasoning: string;
  };

  // Execution result (if state is completed)
  result?: Record<string, any>;
  error?: string;

  // Callbacks
  onApprove?: () => void;
  onReject?: () => void;
  onExecute?: () => void;
}

export function CapabilityShell({
  capabilityId,
  capabilityName,
  capabilityDescription,
  domain,
  state,
  currentStep,
  entityName,
  entityData,
  signals,
  aiRecommendation,
  result,
  error,
  onApprove,
  onReject,
  onExecute,
}: CapabilityShellProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const getDomainColor = (domain: string) => {
    const colors: Record<string, string> = {
      revenue: 'bg-blue-500/10 text-blue-700 border-blue-200',
      csm: 'bg-green-500/10 text-green-700 border-green-200',
      finance: 'bg-purple-500/10 text-purple-700 border-purple-200',
      operations: 'bg-orange-500/10 text-orange-700 border-orange-200',
      people: 'bg-pink-500/10 text-pink-700 border-pink-200',
      product: 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
    };
    return colors[domain] || colors['operations'];
  };

  const getStateColor = (state: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-gray-100 text-gray-800',
      ai_processing: 'bg-blue-100 text-blue-800',
      human_review: 'bg-yellow-100 text-yellow-800',
      executing: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return colors[state] || colors['pending'];
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="border-l-4 border-l-brand">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-background to-background-elevated pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CardTitle className="text-2xl">{capabilityName}</CardTitle>
                <Badge className={getDomainColor(domain)}>{domain.toUpperCase()}</Badge>
                <Badge className={getStateColor(state)}>{state.replace('_', ' ')}</Badge>
              </div>
              <CardDescription className="text-base">{capabilityDescription}</CardDescription>
            </div>
          </div>

          {/* Progress indicator */}
          <div className="mt-4 flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${state === 'pending' ? 'bg-gray-400' : 'bg-green-500'}`} />
            <span>Pending</span>
            <div className={`w-2 h-2 rounded-full ${['ai_processing', 'human_review', 'executing', 'completed', 'failed'].includes(state) ? 'bg-green-500' : 'bg-gray-300'}`} />
            <span>Processing</span>
            <div className={`w-2 h-2 rounded-full ${['completed', 'failed'].includes(state) ? 'bg-green-500' : 'bg-gray-300'}`} />
            <span>Complete</span>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          {/* Entity context */}
          <div className="mb-6 p-4 bg-background-subtle rounded-lg border border-border">
            <h3 className="font-semibold mb-3 text-foreground">Entity Context</h3>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-medium text-muted-foreground">Entity:</span>{' '}
                <span className="text-foreground">{entityName}</span>
              </p>
              {entityData && (
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(entityData).slice(0, 4).map(([key, value]) => (
                    <div key={key} className="text-sm">
                      <span className="font-medium text-muted-foreground">{key}:</span>{' '}
                      <span className="text-foreground">{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Signals */}
          {signals && Object.keys(signals).length > 0 && (
            <div className="mb-6 p-4 bg-background-subtle rounded-lg border border-border">
              <h3 className="font-semibold mb-3 text-foreground">Signals & Health</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(signals).map(([signalType, signal]) => (
                  <div key={signalType} className="p-3 bg-background rounded border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm capitalize text-foreground">{signalType}</span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${signal.trend === 'improving' ? 'bg-green-100 text-green-800' : signal.trend === 'declining' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                        {signal.trend}
                      </span>
                    </div>
                    <div className="w-full bg-background-elevated rounded-full h-2 overflow-hidden">
                      <div className="bg-brand h-full" style={{ width: `${signal.score}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{signal.score}/100</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabs for different content based on state */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              {aiRecommendation && <TabsTrigger value="recommendation">AI Recommendation</TabsTrigger>}
              {result && <TabsTrigger value="result">Result</TabsTrigger>}
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">Workflow Steps</h4>
                <div className="space-y-2">
                  {['assess-fit', 'analysis', 'review', 'execute'].map((step) => (
                    <div
                      key={step}
                      className={`p-3 rounded border ${currentStep === step ? 'bg-brand/10 border-brand' : 'bg-background border-border'}`}
                    >
                      <p className="text-sm font-medium capitalize text-foreground">{step.replace('-', ' ')}</p>
                      {currentStep === step && <p className="text-xs text-muted-foreground mt-1">Currently executing...</p>}
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* AI Recommendation Tab */}
            {aiRecommendation && (
              <TabsContent value="recommendation" className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold text-blue-900">AI Recommendation</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-blue-700">Confidence:</span>
                      <div className="w-24 bg-blue-200 rounded-full h-2 overflow-hidden">
                        <div className="bg-blue-600 h-full" style={{ width: `${aiRecommendation.confidence * 100}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-blue-700">{(aiRecommendation.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>

                  <p className="text-blue-900 mb-3">{aiRecommendation.text}</p>

                  <div className="bg-white p-3 rounded border border-blue-100 mb-4">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-gray-700">Reasoning:</span> {aiRecommendation.reasoning}
                    </p>
                  </div>

                  {state === 'human_review' && (
                    <div className="flex gap-3">
                      <Button onClick={onApprove} className="bg-green-600 hover:bg-green-700">
                        Approve & Execute
                      </Button>
                      <Button onClick={onReject} variant="outline">
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}

            {/* Result Tab */}
            {result && (
              <TabsContent value="result" className="space-y-4">
                <div className={`p-4 rounded-lg border ${state === 'completed' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <h4 className={`font-semibold mb-3 ${state === 'completed' ? 'text-green-900' : 'text-red-900'}`}>
                    {state === 'completed' ? 'Execution Completed Successfully' : 'Execution Failed'}
                  </h4>

                  {error && (
                    <div className="bg-white p-3 rounded border border-red-100 mb-3">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}

                  {result && (
                    <div className="bg-white p-3 rounded border border-green-100">
                      <p className="text-sm font-mono text-gray-700">
                        {JSON.stringify(result, null, 2)}
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>

          {/* Action buttons for pending/AI processing states */}
          {state === 'pending' && (
            <div className="mt-6 flex gap-3">
              <Button onClick={onExecute} className="bg-brand hover:bg-brand-dark">
                Execute Capability
              </Button>
            </div>
          )}

          {state === 'ai_processing' && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900 flex items-center gap-2">
                <span className="animate-spin">⚙️</span>
                AI is processing your request...
              </p>
            </div>
          )}

          {state === 'executing' && (
            <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-sm text-purple-900 flex items-center gap-2">
                <span className="animate-pulse">▶</span>
                Executing capability...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default CapabilityShell;
