import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  
  const { message, context } = body;
  
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Generate contextual response based on message content
  let response = '';
  let actions: any[] = [];
  
  if (message?.toLowerCase().includes('health') || message?.toLowerCase().includes('score')) {
    response = 'Based on recent engagement data, Acme Corp shows strong health indicators. Key factors: 3 meetings in the last 7 days, no open support tickets, and consistent product usage growth of 12% month-over-month.';
    actions = [
      { type: 'proposal', intent: 'Update account health score', entity: 'acc_001' },
    ];
  } else if (message?.toLowerCase().includes('risk') || message?.toLowerCase().includes('churn')) {
    response = 'I\'ve identified 2 accounts at risk: Northwind Traders (health: 34) and WideWorld Importers (health: 12). Northwind shows declining engagement over the past 30 days. WideWorld has not logged in for 45 days and has an outstanding support ticket.';
    actions = [
      { type: 'attention', entity: 'acc_002', reason: 'Declining engagement' },
      { type: 'attention', entity: 'acc_005', reason: 'Inactive for 45 days' },
    ];
  } else if (message?.toLowerCase().includes('sync') || message?.toLowerCase().includes('integration')) {
    response = 'Current integration status: 3 systems connected (Salesforce, HubSpot, Slack), 1 degraded (GitHub - rate limited), 1 available (Jira). Total synced entities: 2,505. Last full sync completed 2 hours ago.';
    actions = [];
  } else {
    response = `I understand you're asking about: "${message}". I can help you with account health, risk analysis, integration status, or operational intelligence. What would you like to know?`;
    actions = [];
  }
  
  return NextResponse.json({
    success: true,
    data: {
      id: `ai_${Date.now()}`,
      response,
      actions,
      model: 'gpt-4o',
      confidence: 0.85,
      tokens_used: { input: 150, output: 250 },
      latency_ms: 450,
    },
  });
}
