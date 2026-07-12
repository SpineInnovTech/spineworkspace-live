'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle } from 'lucide-react';

type AuthorizationState = 'idle' | 'authorizing' | 'authorized' | 'failed';

export default function ConnectionsPage() {
  const [provider, setProvider] = useState<string | null>(null);
  const [authState, setAuthState] = useState<AuthorizationState>('idle');
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [discoveryComplete, setDiscoveryComplete] = useState(false);

  const authorize = async () => {
    if (!provider) return;
    setAuthState('authorizing');
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setAuthState('authorized');
    setDiscoveryComplete(false);
    setDiscoveredCount(0);
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setDiscoveredCount((prev) => prev + 7);
    }
    setDiscoveryComplete(true);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Connections</h1>
        <p className="text-muted-foreground">Connection detail and authorization flow for installed connectors.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {['Salesforce', 'HubSpot', 'Slack'].map((item) => (
          <button key={item} onClick={() => { setProvider(item); setAuthState('idle'); setDiscoveredCount(0); setDiscoveryComplete(false); }} className={`rounded-xl border p-4 text-left transition-colors ${provider === item ? 'border-brand bg-brand/5' : 'border-border hover:border-muted-foreground'}`}>
            <div className="font-medium">{item}</div>
            <div className="text-sm text-muted-foreground">Provider connection</div>
            <div className="mt-2"><Badge variant={provider === item ? 'default' : 'outline'}>{provider === item ? 'Selected' : 'Select'}</Badge></div>
          </button>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Authorization Flow</CardTitle>
          <CardDescription>Simulate the user-facing authorization experience.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={authorize} disabled={!provider || authState === 'authorizing' || authState === 'authorized'}>Authorize Connection</Button>
            <Badge variant={authState === 'authorized' ? 'default' : 'secondary'}>{authState === 'idle' ? 'Not authorized' : authState}</Badge>
            {authState === 'authorized' && <span className="text-sm text-muted-foreground inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-green-600" /> Connected</span>}
            {authState === 'failed' && <span className="text-sm text-muted-foreground inline-flex items-center gap-1"><AlertCircle className="h-4 w-4 text-red-600" /> Authorization failed</span>}
          </div>
          {provider && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Discovery Progress</div>
              <Progress value={discoveryComplete ? 100 : Math.min((discoveredCount / 21) * 100, 100)} />
              <div className="text-sm text-muted-foreground">{discoveryComplete ? 'Discovery complete' : `Discovered ${discoveredCount} items...`}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
