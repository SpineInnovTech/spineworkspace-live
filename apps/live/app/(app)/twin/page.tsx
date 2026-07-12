'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Brain, Sparkles } from 'lucide-react';

type TwinPanel = 'overview' | 'proposals' | 'executions';

export default function TwinPage() {
  const [panel, setPanel] = useState<TwinPanel>('overview');
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<{ id: string; role: 'user' | 'twin'; text: string }[]>([
    { id: '1', role: 'twin', text: 'Twin is active. Ask for a proposal, assign a capability, or check continuity context.' },
  ]);

  const sendMessage = async () => {
    if (!message.trim()) return;
    const userMessage = { id: String(Date.now()), role: 'user' as const, text: message };
    setChat((prev) => [...prev, userMessage]);
    setMessage('');
    await new Promise((resolve) => setTimeout(resolve, 600));
    setChat((prev) => [...prev, { id: String(Date.now() + 1), role: 'twin', text: 'This is a simulated Twin response. Wire platform.ai.execute for real execution.' }]);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">AI Twin Workbench</h1>
        <p className="text-muted-foreground">Silent partner inside the workbench: proposals, context, and governed actions.</p>
      </div>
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
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Status</div><div className="font-semibold">Active</div></div>
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Pending Proposals</div><div className="font-semibold">2</div></div>
                <div className="rounded-lg border p-3"><div className="text-muted-foreground">Context State</div><div className="font-semibold">Hydrated</div></div>
              </div>
            )}
            {panel === 'proposals' && <div className="space-y-2 text-sm text-muted-foreground"><div className="rounded-lg border p-3">Proposal #1024 — Update account plan</div><div className="rounded-lg border p-3">Proposal #1025 — Sync Salesforce contacts</div></div>}
            {panel === 'executions' && <div className="space-y-2 text-sm text-muted-foreground"><div className="rounded-lg border p-3">Execution #8831 — completed</div><div className="rounded-lg border p-3">Execution #8832 — awaiting approval</div></div>}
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
              <input className="flex-1 rounded-md border bg-background px-3 py-2 text-sm" placeholder="Ask your Twin..." value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && sendMessage()} />
              <Button onClick={sendMessage}>Send</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
