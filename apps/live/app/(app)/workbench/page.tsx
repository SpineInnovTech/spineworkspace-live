'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search } from 'lucide-react';

const MOCK_ENTITIES = [
  { id: 'acc_1', name: 'Acme Corp', type: 'account', status: 'Active', health: 82, lastActivity: '2 hours ago' },
  { id: 'acc_2', name: 'Northwind', type: 'account', status: 'At Risk', health: 34, lastActivity: '18 hours ago' },
  { id: 'acc_3', name: 'Contoso', type: 'account', status: 'Active', health: 67, lastActivity: '1 day ago' },
];

export default function WorkbenchPage() {
  const [filter, setFilter] = useState('');
  const filtered = MOCK_ENTITIES.filter((entity) => entity.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">User Workbench</h1>
        <p className="text-muted-foreground">Primary operating surface: accounts, signals, and continuity actions.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">3</div><p className="text-xs text-muted-foreground mt-1">Tracked Entities</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">2</div><p className="text-xs text-muted-foreground mt-1">Active Pipelines</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">1</div><p className="text-xs text-muted-foreground mt-1">Pending Approvals</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">12</div><p className="text-xs text-muted-foreground mt-1">AI Suggestions</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Search className="h-5 w-5" /> Entity Explorer</CardTitle>
          <CardDescription>Spine-backed entity list with local filtering.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Filter entities..." value={filter} onChange={(event) => setFilter(event.target.value)} />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Last Activity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entity) => (
                <TableRow key={entity.id}>
                  <TableCell className="font-mono text-xs">{entity.id}</TableCell>
                  <TableCell className="font-medium">{entity.name}</TableCell>
                  <TableCell className="capitalize">{entity.type}</TableCell>
                  <TableCell><span className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs">{entity.status}</span></TableCell>
                  <TableCell>{entity.health}%</TableCell>
                  <TableCell className="text-muted-foreground">{entity.lastActivity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
