'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { getPlatformClient, type IntegrationConnection, type IntegrationCatalogEntry } from '@/lib/platform-client';

type AuthorizationState = 'idle' | 'authorizing' | 'authorized' | 'failed';

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<IntegrationConnection[]>([]);
  const [catalog, setCatalog] = useState<IntegrationCatalogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [authState, setAuthState] = useState<AuthorizationState>('idle');
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [discoveryComplete, setDiscoveryComplete] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const [conns, cats] = await Promise.all([
        client.integrations.listConnections(),
        client.integrations.getCatalog(),
      ]);
      setConnections(conns);
      setCatalog(cats);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load connections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const authorize = async () => {
    if (!provider) return;
    setAuthState('authorizing');
    try {
      const client = getPlatformClient();
      await client.integrations.connect(provider);
      setAuthState('authorized');
      setDiscoveryComplete(false);
      setDiscoveredCount(0);
      for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        setDiscoveredCount((prev) => prev + 7);
      }
      setDiscoveryComplete(true);
      // Refresh connections list
      const updated = await client.integrations.listConnections();
      setConnections(updated);
    } catch {
      setAuthState('failed');
    }
  };

  const providerNames = catalog.length > 0
    ? catalog.map((c) => ({ label: c.label, provider: c.provider, connected: c.connected }))
    : [{ label: 'Salesforce', provider: 'salesforce', connected: false },
       { label: 'HubSpot', provider: 'hubspot', connected: false },
       { label: 'Slack', provider: 'slack', connected: false }];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Connections</h1>
          <p className="text-muted-foreground">Connection detail and authorization flow for installed connectors.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-6 space-y-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-6 w-16" />
            </CardContent></Card>
          ))}
        </div>
        <Card>
          <CardHeader><Skeleton className="h-5 w-48" /></CardHeader>
          <CardContent className="space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-4 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Connections</h1>
          <p className="text-muted-foreground">Connection detail and authorization flow for installed connectors.</p>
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
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Connections</h1>
        <p className="text-muted-foreground">Connection detail and authorization flow for installed connectors.</p>
      </div>
      {providerNames.length === 0 ? (
        <EmptyState variant="no-integrations" />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {providerNames.map((item) => (
            <button key={item.provider} onClick={() => { setProvider(item.provider); setAuthState('idle'); setDiscoveredCount(0); setDiscoveryComplete(false); }} className={`rounded-xl border p-4 text-left transition-colors ${provider === item.provider ? 'border-brand bg-brand/5' : 'border-border hover:border-muted-foreground'}`}>
              <div className="font-medium">{item.label}</div>
              <div className="text-sm text-muted-foreground">{item.connected ? 'Connected' : 'Provider connection'}</div>
              <div className="mt-2"><Badge variant={provider === item.provider ? 'default' : 'outline'}>{item.connected ? 'Connected' : provider === item.provider ? 'Selected' : 'Select'}</Badge></div>
            </button>
          ))}
        </div>
      )}
      {connections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Connections</CardTitle>
            <CardDescription>Currently connected providers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {connections.map((conn) => (
              <div key={conn.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <div className="font-medium">{conn.label}</div>
                  <div className="text-xs text-muted-foreground">Synced {conn.sync_count} times · Last: {conn.last_sync_at}</div>
                </div>
                <Badge variant={conn.status === 'connected' ? 'default' : conn.status === 'error' ? 'destructive' : 'secondary'}>{conn.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Authorization Flow</CardTitle>
          <CardDescription>Simulate the user-facing authorization experience.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={authorize} disabled={!provider || authState === 'authorizing' || authState === 'authorized'}>
              {authState === 'authorizing' ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null} Authorize Connection
            </Button>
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
