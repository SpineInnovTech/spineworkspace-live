'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, Users, BarChart3, Brain, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { getPlatformClient, type SpineEntity, type GovernanceProposal } from '@/lib/platform-client';

interface DashboardStats {
  connectedSystems: number;
  entities: number;
  pendingProposals: number;
  activeWorkflows: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({ connectedSystems: 0, entities: 0, pendingProposals: 0, activeWorkflows: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const [entities, connections, proposals] = await Promise.all([
        client.spine.listEntities(),
        client.integrations.listConnections(),
        client.governance.listProposals(),
      ]);
      setStats({
        connectedSystems: connections.length,
        entities: entities.length,
        pendingProposals: proposals.filter((p: GovernanceProposal) => p.status === 'pending').length,
        activeWorkflows: proposals.filter((p: GovernanceProposal) => p.status === 'approved').length,
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const statCards = [
    { label: 'Connected Systems', value: stats.connectedSystems, icon: Zap, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
    { label: 'Tracked Entities', value: stats.entities, icon: Users, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
    { label: 'Pending Proposals', value: stats.pendingProposals, icon: Brain, iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
    { label: 'Approved Workflows', value: stats.activeWorkflows, icon: BarChart3, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">Welcome to your IntegrateWise workspace</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-6"><div className="flex items-center justify-between">
              <div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-8 w-12" /></div>
              <Skeleton className="w-12 h-12 rounded-lg" />
            </div></Card>
          ))
        ) : error ? (
          <Card className="p-6 md:col-span-4">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p className="text-sm">{error}</p>
              <button onClick={load} className="text-sm underline text-muted-foreground hover:text-foreground ml-auto">Retry</button>
            </div>
          </Card>
        ) : (
          statCards.map((s) => (
            <Card key={s.label} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">{s.label}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-2">{s.value}</p>
                </div>
                <div className={`w-12 h-12 ${s.iconBg} rounded-lg flex items-center justify-center`}>
                  <s.icon className={`h-6 w-6 ${s.iconColor}`} />
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Getting started</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-slate-200 hover:border-blue-400">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Complete Onboarding</h3>
                <p className="text-slate-600 text-sm mt-2">Set up your workspace, team, and integrations</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <Button className="mt-4" asChild>
              <Link href="/onboarding">Start onboarding <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-slate-200 hover:border-green-400">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Connect Your Systems</h3>
                <p className="text-slate-600 text-sm mt-2">Integrate with CRM, ERP, and other tools</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <Button variant="outline" className="mt-4" asChild>
              <Link href="/integrations">Browse integrations <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-slate-200 hover:border-purple-400">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Explore the Workspace</h3>
                <p className="text-slate-600 text-sm mt-2">Learn about your adaptive workbench</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Brain className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <Button variant="outline" className="mt-4" asChild>
              <Link href="/workspace">Open workspace <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-slate-200 hover:border-orange-400">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900">Invite Your Team</h3>
                <p className="text-slate-600 text-sm mt-2">Add team members and set permissions</p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BarChart3 className="h-5 w-5 text-orange-600" />
              </div>
            </div>
            <Button variant="outline" className="mt-4" asChild>
              <Link href="/settings/team">Manage team <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
