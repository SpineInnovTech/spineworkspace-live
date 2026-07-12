'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, CheckCircle2, AlertCircle } from 'lucide-react';

type ProposalStatus = 'pending' | 'approved' | 'rejected';

interface Proposal {
  id: string;
  intent: string;
  actor: string;
  entity: string;
  capability: string;
  status: ProposalStatus;
  createdAt: string;
}

const MOCK_PROPOSALS: Proposal[] = [
  { id: '1024', intent: 'Update account plan', actor: 'Twin', entity: 'Acme Corp', capability: 'account.update', status: 'pending', createdAt: '2026-07-12T10:00:00Z' },
  { id: '1025', intent: 'Sync Salesforce contacts', actor: 'Automation', entity: 'Northwind', capability: 'integration.sync', status: 'pending', createdAt: '2026-07-12T08:30:00Z' },
  { id: '1023', intent: 'Archive stale leads', actor: 'Governor', entity: 'Contoso', capability: 'entity.archive', status: 'approved', createdAt: '2026-07-11T14:00:00Z' },
];

export default function GovernancePage() {
  const [proposals, setProposals] = useState<Proposal[]>(MOCK_PROPOSALS);

  const handleDecision = (id: string, status: ProposalStatus) => {
    setProposals((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Governance and Approval Workbench</h1>
        <p className="text-muted-foreground">Review proposals, evidence, and governed actions before execution.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((item) => item.status === 'pending').length}</div><p className="text-xs text-muted-foreground mt-1">Pending</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((item) => item.status === 'approved').length}</div><p className="text-xs text-muted-foreground mt-1">Approved</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{proposals.filter((item) => item.status === 'rejected').length}</div><p className="text-xs text-muted-foreground mt-1">Rejected</p></CardContent></Card>
      </div>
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
                <TableHead>Intent</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Capability</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposals.map((proposal) => (
                <TableRow key={proposal.id}>
                  <TableCell className="font-mono text-xs">{proposal.id}</TableCell>
                  <TableCell className="font-medium">{proposal.intent}</TableCell>
                  <TableCell>{proposal.actor}</TableCell>
                  <TableCell>{proposal.entity}</TableCell>
                  <TableCell>{proposal.capability}</TableCell>
                  <TableCell><Badge variant={proposal.status === 'pending' ? 'secondary' : proposal.status === 'approved' ? 'default' : 'destructive'}>{proposal.status}</Badge></TableCell>
                  <TableCell>
                    {proposal.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleDecision(proposal.id, 'approved')}><CheckCircle2 className="h-4 w-4 mr-1" /> Approve</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDecision(proposal.id, 'rejected')}><AlertCircle className="h-4 w-4 mr-1" /> Reject</Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
