'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Store } from 'lucide-react';

interface ConnectorListing {
  id: string;
  name: string;
  category: string;
  description: string;
  status: 'available' | 'installed';
}

const MARKETPLACE_ITEMS: ConnectorListing[] = [
  { id: 'salesforce', name: 'Salesforce', category: 'CRM', description: 'Accounts, opportunities, contacts, and activities.', status: 'installed' },
  { id: 'hubspot', name: 'HubSpot', category: 'CRM', description: 'Companies, deals, contacts, and engagement activity.', status: 'available' },
  { id: 'slack', name: 'Slack', category: 'Communication', description: 'Notifications, approvals, and event alerts.', status: 'available' },
  { id: 'quickbooks', name: 'QuickBooks', category: 'Accounting', description: 'Invoices, transactions, and financial reports.', status: 'available' },
  { id: 'sap', name: 'SAP', category: 'ERP', description: 'Orders, invoices, materials, and finance.', status: 'available' },
  { id: 'github', name: 'GitHub', category: 'Engineering', description: 'Issues, pull requests, deployments, and audits.', status: 'available' },
];

export default function MarketplacePage() {
  const [installed, setInstalled] = useState<string[]>(['salesforce']);

  const toggleInstall = (id: string) => {
    setInstalled((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const statusFor = (id: string) => (installed.includes(id) ? 'installed' : 'available');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Connector Marketplace</h1>
        <p className="text-muted-foreground">Discover and manage connectors behind platform capability contracts.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Store className="h-5 w-5" /> Available Connectors</CardTitle>
          <CardDescription>Install connectors to extend IntegrateWise continuity flows.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MARKETPLACE_ITEMS.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className="text-muted-foreground">{item.description}</TableCell>
                  <TableCell><Badge variant={statusFor(item.id) === 'installed' ? 'default' : 'outline'}>{statusFor(item.id)}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant={statusFor(item.id) === 'installed' ? 'outline' : 'default'} onClick={() => toggleInstall(item.id)}>{statusFor(item.id) === 'installed' ? 'Uninstall' : 'Install'}</Button>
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
