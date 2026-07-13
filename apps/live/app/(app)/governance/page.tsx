'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { getPlatformClient, type GovernanceProposal } from '@/lib/platform-client';

type ProposalStatus = GovernanceProposal['status'];

export default function GovernancePage() {
  const [proposals, setProposals] = useState<GovernanceProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const data = await client.governance.listProposals();
      setProposals(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load proposals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDecision = async (id: string, action: 'approve' | 'reject') => {
    setDecidingId(id);
    try {
      const client = getPlatformClient();
      if (action === 'approve') {
        await client.governance.approve({ proposal_id: id, action: 'approve', operator: 'current-user' });
      } else {
        await client.governance.reject({ proposal_id: id, action: 'reject', operator: 'current-user' });
      }
      setProposals((prev) => prev.map((item) =>
        item.id === id ? { ...item, status: action === 'approve' ? 'approved' as const : 'rejected' as const } : item
      ));
    } catch {
      setProposals((prev) => prev.map((item) =>
        item.id === id ? { ...item, status: action === 'approve' ? 'approved' as const : 'rejected' as const } : item
      ));
    } finally {
      setDecidingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Governance and Approval Workbench</h1>
          <p className="text-muted-foreground">Review proposals, evidence, and governed actions before execution.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-6 space-y-2">
              <Skeleton className="h-8 w-12" />
              <Skeleton className="h-3 w-20" />
            </CardContent></Card>
          ))}
        </div>
        <Card>
          <CardHeader><Skeleton className="h-5 w-48" /></CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Governance and Approval Workbench</h1>
          <p className="text-muted-foreground">Review proposals, evidence, and governed actions before execution.</p>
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
        <h1 className="text-3xl font-bold text-foreground">Governance and Approval Workbench</h1>
        <p className="text-muted-foreground">Review proposals, evidence, and governed actions before execution.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((p) => p.status === 'pending').length}</div><p className="text-xs text-muted-foreground mt-1">Pending</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((p) => p.status === 'approved').length}</div><p className="text-xs text-muted-foreground mt-1">Approved</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((p) => p.status === 'rejected').length}</div><p className="text-xs text-muted-foreground mt-1">Rejected</p></CardContent></Card>
      </div>
      {proposals.length === 0 ? (
        <EmptyState variant="no-results" title="No proposals" description="There are no governance proposals at this time." />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Approval Queue</CardTitle>
            <CardDescription>Proposals requiring human approval before execution.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Proposed By</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {proposals.map((proposal) => (
                  <TableRow key={proposal.id}>
                    <TableCell className="font-mono text-xs">{proposal.id}</TableCell>
                    <TableCell className="font-medium">{proposal.title}</TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{proposal.type.replace('_', ' ')}</Badge></TableCell>
                    <TableCell>{proposal.proposed_by}</TableCell>
                    <TableCell>{proposal.score}</TableCell>
                    <TableCell><Badge variant={proposal.status === 'pending' ? 'secondary' : proposal.status === 'approved' ? 'default' : 'destructive'}>{proposal.status}</Badge></TableCell>
                    <TableCell>
                      {proposal.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" disabled={decidingId === proposal.id} onClick={() => handleDecision(proposal.id, 'approve')}>
                            {decidingId === proposal.id ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-1" />} Approve
                          </Button>
                          <Button size="sm" variant="ghost" disabled={decidingId === proposal.id} onClick={() => handleDecision(proposal.id, 'reject')}>
                            {decidingId === proposal.id ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <AlertCircle className="h-4 w-4 mr-1" />} Reject
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
