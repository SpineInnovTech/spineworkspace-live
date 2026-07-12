'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Zap, Database, Users, BarChart3, Settings } from 'lucide-react';
import Link from 'next/link';

const CAPABILITIES = [
  { id: 'data-sync', name: 'Data Synchronization', icon: Database, status: 'discovered' },
  { id: 'user-mgmt', name: 'User Management', icon: Users, status: 'discovered' },
  { id: 'analytics', name: 'Analytics Engine', icon: BarChart3, status: 'discovering' },
  { id: 'automation', name: 'Workflow Automation', icon: Zap, status: 'pending' },
  { id: 'config', name: 'Configuration', icon: Settings, status: 'pending' },
];

export default function CapabilityDiscoveryPage() {
  const [capabilities] = useState(CAPABILITIES);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Capability Discovery</h1>
        <p className="text-muted-foreground">Scanning for available platform capabilities and integrations...</p>
      </div>

      <div className="grid gap-4">
        {capabilities.map((cap) => {
          const Icon = cap.icon;
          return (
            <Card key={cap.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-base">{cap.name}</CardTitle>
                    <CardDescription>Capability ID: {cap.id}</CardDescription>
                  </div>
                </div>
                <Badge
                  variant={
                    cap.status === 'discovered'
                      ? 'default'
                      : cap.status === 'discovering'
                        ? 'secondary'
                        : 'outline'
                  }
                >
                  {cap.status === 'discovering' && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
                  {cap.status.charAt(0).toUpperCase() + cap.status.slice(1)}
                </Badge>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <div className="flex gap-3 justify-end">
        <Link href="/onboarding/schema-discovery">
          <Button variant="outline">Back</Button>
        </Link>
        <Link href="/onboarding/spine-init">
          <Button>Continue to Spine Initialization</Button>
        </Link>
      </div>
    </div>
  );
}
