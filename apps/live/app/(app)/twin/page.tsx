'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { getPlatformClient, type AIExecutionResponse } from '@/lib/platform-client';

type TwinPanel = 'overview' | 'proposals' | 'executions';

export default function TwinPage() {
  const [panel, setPanel] = useState<TwinPanel>('overview');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [chat, setChat] = useState<{ id: string; role: 'user' | 'twin'; text: string }[]>([
    { id: 'welcome', role: 'twin', text: 'Twin is active. Ask for a proposal, assign a capability, or check continuity context.' },
  ]);
  const [lastResponse, setLastResponse] = useState<AIExecutionResponse | null>(null);
  const [twinError, setTwinError] = useState<string | null>(null);

  const sendMessage = async () => {
    if (!message.trim() || sending) return;
    const userMessage = { id: String(Date.now()), role: 'user' as const, text: message };
    setChat((prev) => [...prev, userMessage]);
    setMessage('');
    setSending(true);
    setTwinError(null);
    try {
      const client = getPlatformClient();
      const result = await client.ai.execute({
        capability_id: 'twin-chat',
        input: { message },
      });
      setLastResponse(result);
      const responseText = result.output?.response as string ?? `Execution completed (confidence: ${(result.confidence * 100).toFixed(0)}%)`;
      setChat((prev) => [...prev, { id: String(Date.now() + 1), role: 'twin', text: responseText }]);
    } catch (e: unknown) {
      setTwinError(e instanceof Error ? e.message : 'Twin execution failed');
      setChat((prev) => [...prev, { id: String(Date.now() + 1), role: 'twin', text: 'Twin execution failed. Please try again.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">AI Twin Workbench</h1>
        <p className="text-muted-foreground">Silent partner inside the workbench: proposals, context, and governed actions.</p>
      </div>
      {twinError && (
        <Card className="border-destructive">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{twinError}</span>
              <button onClick={() => setTwinError(null)} className="ml-auto text-muted-foreground hover:text-foreground">dismiss</button>
            </div>
          </CardContent>
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5" /> Twin Panel</CardTitle>
            <CardDescription>Live state, evidence, and action quartet.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button variant={panel === 'overview' ? 'default' : 'outline'} onClick={() => setPanel('overview')}>Overview</Button>
              <Button variant={panel === 'proposals' ? 'default' : 'outline'} onClick={() => setPanel('proposals')}>Proposals</Button>
              <Button variant={panel === 'executions' ? 'default' : 'outline'} onClick={() => setPanel('executions')}>Executions</Button>
            </div>
            {panel === 'overview' && (
              <div className="grid gap-3 md:grid-cols-3 text-sm">
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Status</div><div className="font-semibold">{lastResponse ? 'Active' : 'Ready'}</div></div>
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Last Confidence</div><div className="font-semibold">{lastResponse ? `${(lastResponse.confidence * 100).toFixed(0)}%` : '—'}</div></div>
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Model</div><div className="font-semibold">{lastResponse?.model ?? '—'}</div></div>
              </div>
            )}
            {panel === 'proposals' && <p className="text-sm text-muted-foreground py-4">Proposals appear when Twin generates governance items.</p>}
            {panel === 'executions' && lastResponse && (
              <div className="space-y-2 text-sm">
                <div className="rounded-lg border p-3">
                  Execution #{lastResponse.id} — <Badge variant={lastResponse.status === 'completed' ? 'default' : 'destructive'}>{lastResponse.status}</Badge>
                  <span className="text-muted-foreground ml-2">({lastResponse.execution_time_ms}ms)</span>
                </div>
              </div>
            )}
            {panel === 'executions' && !lastResponse && <p className="text-sm text-muted-foreground py-4">No executions yet. Send a message to the Twin.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Twin Action</CardTitle>
            <CardDescription>In-place context actions, not a global chat drawer.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {chat.map((item) => (
                <div key={item.id} className={`text-sm rounded-lg border p-2 ${item.role === 'user' ? 'border-brand/40 bg-brand/5' : 'border-border'}`}>
                  <div className="font-medium capitalize">{item.role}</div>
                  <div className="text-muted-foreground">{item.text}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
                placeholder="Ask your Twin..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                disabled={sending}
              />
              <Button onClick={sendMessage} disabled={sending}>
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
