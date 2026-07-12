'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings } from 'lucide-react';

const INFRA_OPTIONS = [
  { id: 'cloudflare', label: 'Cloudflare', description: 'Workers, D1, KV, R2, AI Gateway' },
  { id: 'aws', label: 'AWS', description: 'Lambda, DynamoDB, S3, Bedrock' },
  { id: 'gcp', label: 'GCP', description: 'Cloud Run, Firestore, GCS, Vertex' },
  { id: 'azure', label: 'Azure', description: 'Container Apps, Cosmos, Blob, OpenAI' },
] as const;

const DEFAULT_CAPABILITIES = {
  memory: true,
  continuity: true,
  governance: true,
  twin: true,
  marketplace: false,
};

export default function ConfigurationPage() {
  const [infra, setInfra] = useState('cloudflare');
  const [capabilities, setCapabilities] = useState(DEFAULT_CAPABILITIES);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const handleSave = async () => {
    setStatus('saving');
    await new Promise((resolve) => setTimeout(resolve, 700));
    setStatus('saved');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Configuration Manager</h1>
        <p className="text-muted-foreground">Define infrastructure defaults and capability contracts for this workspace.</p>
      </div>
      <Tabs defaultValue="infrastructure" className="space-y-4">
        <TabsList>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="capabilities">Capabilities</TabsTrigger>
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
        </TabsList>
        <TabsContent value="infrastructure" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" /> Infrastructure Provider</CardTitle>
              <CardDescription>Select the runtime substrate and regional behavior.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {INFRA_OPTIONS.map((option) => (
                <button key={option.id} onClick={() => setInfra(option.id)} className={`rounded-xl border p-4 text-left transition-colors ${infra === option.id ? 'border-brand bg-brand/5' : 'border-border hover:border-muted-foreground'}`}>
                  <div className="font-semibold">{option.label}</div>
                  <div className="text-sm text-muted-foreground">{option.description}</div>
                  <div className="mt-3">
                    <Badge variant={infra === option.id ? 'default' : 'outline'}>{infra === option.id ? 'Selected' : 'Available'}</Badge>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="capabilities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Capability Contracts</CardTitle>
              <CardDescription>Enable or disable contracts for this workspace.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {Object.entries(DEFAULT_CAPABILITIES).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <div className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                    <div className="text-sm text-muted-foreground">Capability contract: /api/platform/v1/{key}</div>
                  </div>
                  <Button variant={value ? 'default' : 'outline'} onClick={() => setCapabilities((prev) => ({ ...prev, [key]: !prev[key] }))}>{value ? 'Enabled' : 'Disabled'}</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="workspace" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Defaults</CardTitle>
              <CardDescription>Branding, defaults, and localization preferences.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><div className="text-sm font-medium">Display Name</div><input className="w-full rounded-md border bg-background px-3 py-2 text-sm" defaultValue="IntegrateWise Workspace" /></div>
              <div className="space-y-2"><div className="text-sm font-medium">Locale</div><select className="w-full rounded-md border bg-background px-3 py-2 text-sm"><option>en-US</option><option>en-IN</option></select></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={status === 'saving'}>{status === 'saving' ? 'Saving...' : 'Save Configuration'}</Button>
        {status === 'saved' && <Badge variant="outline">Saved</Badge>}
      </div>
    </div>
  );
}
