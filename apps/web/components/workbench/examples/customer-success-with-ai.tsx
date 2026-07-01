/**
 * Customer Success Workbench with AI Integration
 *
 * Example showing how to integrate AI insights, predictions, and agents
 * into a workbench for enhanced decision-making.
 */

'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles, MessageSquare, TrendingUp } from 'lucide-react'
import { AIMetricCard } from '../ai-metric-card'
import { useWorkbenchAI } from '@/lib/hooks/useWorkbenchAI'
import { useAIAgent } from '@/lib/hooks/useAIAgent'

export interface CustomerSuccessWithAIProps {
  accountId?: string
  departmentId?: string
}

export function CustomerSuccessWithAI({ accountId, departmentId }: CustomerSuccessWithAIProps) {
  const [activeTab, setActiveTab] = useState('metrics')

  // Sample metric context for demonstration
  const metricContext = {
    'nrr': { current: 108, target: 110, trend: 2.5 },
    'health-score': { current: 78, target: 85, trend: -1.2 },
    'churn-risk': { current: 12, target: 5, trend: 2.1 },
    'expansion-revenue': { current: 145000, target: 180000, trend: 8.3 },
    'renewal-rate': { current: 92, target: 95, trend: 0.5 },
  }

  // Initialize AI features for workbench
  const {
    insights,
    recommendations,
    analysis,
    predictions,
    isLoading,
    error,
    generateAnalysis,
    generatePredictions,
    hasInsights,
    hasAnalysis,
  } = useWorkbenchAI({
    workbench: 'customer-success',
    metricContext,
    enableAnalysis: true,
    enablePredictions: true,
    enableRecommendations: true,
  })

  // Initialize AI agent for conversational interaction
  const {
    messages,
    isLoading: agentLoading,
    error: agentError,
    sendMessage: sendAgentMessage,
    clearMessages,
  } = useAIAgent({
    workbench: 'customer-success',
    onError: (err) => console.error('Agent error:', err),
  })

  const [agentInput, setAgentInput] = useState('')
  const [showAgent, setShowAgent] = useState(false)

  const handleSendMessage = async () => {
    if (!agentInput.trim()) return
    await sendAgentMessage(agentInput)
    setAgentInput('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Customer Success Dashboard</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAgent(!showAgent)}
            className="gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            AI Agent
          </Button>
          <Button
            onClick={() => generateAnalysis()}
            disabled={isLoading}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {isLoading ? 'Analyzing...' : 'Full Analysis'}
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-sm text-red-800">{error}</p>
        </Card>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="metrics">Metrics & Insights</TabsTrigger>
          <TabsTrigger value="analysis">
            Analysis
            {hasAnalysis && <Sparkles className="w-3 h-3 ml-1 text-amber-500" />}
          </TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Metrics Tab with AI */}
        <TabsContent value="metrics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AIMetricCard
              workbench="customer-success"
              metricId="nrr"
              title="Net Revenue Retention"
              value="108%"
              unit="YoY"
              trend={2.5}
              threshold={100}
              thresholdType="above"
              showRecommendations={true}
            />
            <AIMetricCard
              workbench="customer-success"
              metricId="health-score"
              title="Account Health Score"
              value="78"
              unit="/ 100"
              trend={-1.2}
              threshold={80}
              thresholdType="above"
              showRecommendations={true}
            />
            <AIMetricCard
              workbench="customer-success"
              metricId="churn-risk"
              title="Accounts at Risk"
              value="12"
              unit="accounts"
              trend={2.1}
              threshold={10}
              thresholdType="below"
              showRecommendations={true}
            />
            <AIMetricCard
              workbench="customer-success"
              metricId="expansion-revenue"
              title="Expansion Revenue"
              value="$145K"
              unit="monthly"
              trend={8.3}
              threshold={150000}
              thresholdType="above"
              showRecommendations={true}
            />
            <AIMetricCard
              workbench="customer-success"
              metricId="renewal-rate"
              title="Renewal Rate"
              value="92%"
              unit="of cohort"
              trend={0.5}
              threshold={90}
              thresholdType="above"
              showRecommendations={true}
            />
          </div>

          {/* AI Insights Summary */}
          {hasInsights && (
            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Insights
              </h3>
              <div className="space-y-2">
                {insights.slice(0, 3).map(insight => (
                  <div key={insight.id} className="text-sm text-blue-800">
                    <p className="font-medium">{insight.title}</p>
                    <p className="text-blue-700">{insight.description}</p>
                    {insight.actionItems && insight.actionItems.length > 0 && (
                      <ul className="mt-2 ml-4 list-disc">
                        {insight.actionItems.slice(0, 2).map((item, idx) => (
                          <li key={idx} className="text-xs">{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis">
          {hasAnalysis ? (
            <Card className="p-6">
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-sm text-foreground">
                  {analysis}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center">
              <Button
                onClick={() => generateAnalysis()}
                disabled={isLoading}
                size="lg"
                className="gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Analysis...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Detailed Analysis
                  </>
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Get AI-powered analysis of your Customer Success metrics and trends
              </p>
            </Card>
          )}
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  30-Day Forecast
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => generatePredictions()}
                >
                  Generate
                </Button>
              </div>

              {Object.keys(predictions).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(predictions).map(([key, value]: [string, any]) => (
                    <div key={key} className="p-3 bg-slate-50 rounded border border-slate-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{value.metric}</p>
                          <p className="text-xs text-muted-foreground">
                            {value.current} → {value.predicted}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-blue-600">
                            {value.changePercent > 0 ? '+' : ''}{value.changePercent.toFixed(1)}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {(value.confidence * 100).toFixed(0)}% confidence
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No predictions generated yet. Click "Generate" to see forecasts.
                </p>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations">
          <div className="space-y-4">
            {Object.entries(recommendations).map(([metricId, recs]: [string, any]) => (
              recs.length > 0 && (
                <Card key={metricId} className="p-4">
                  <h3 className="font-semibold mb-3 capitalize">{metricId} - Recommendations</h3>
                  <ul className="space-y-2">
                    {recs.map((rec: string, idx: number) => (
                      <li key={idx} className="text-sm text-foreground flex gap-2">
                        <span className="text-primary font-semibold">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </Card>
              )
            ))}
            {Object.values(recommendations).every((recs: any) => recs.length === 0) && (
              <Card className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No recommendations available yet
                </p>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* AI Agent Chat */}
      {showAgent && (
        <Card className="p-4 border-2 border-primary/20">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            AI Agent Chat
          </h3>

          {/* Chat History */}
          <div className="mb-4 max-h-64 overflow-y-auto space-y-3 bg-slate-50 p-3 rounded">
            {messages.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                Ask the AI agent questions about your Customer Success metrics
              </p>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  className={`text-sm ${
                    msg.role === 'user'
                      ? 'ml-8 p-2 bg-blue-100 text-blue-900 rounded'
                      : 'mr-8 p-2 bg-slate-200 text-slate-900 rounded'
                  }`}
                >
                  {msg.content}
                </div>
              ))
            )}
            {agentLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                Agent thinking...
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={agentInput}
              onChange={e => setAgentInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask about metrics, trends, or recommendations..."
              className="flex-1 px-3 py-2 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Button
              onClick={handleSendMessage}
              disabled={agentLoading || !agentInput.trim()}
              size="sm"
            >
              Send
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearMessages}
            >
              Clear
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
