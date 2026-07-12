'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield } from 'lucide-react';

const MOCK_TENANTS = [
  { id: 'tenant-iw-101', name: 'Acme Corp', plan: 'Business', users: 24, status: 'active' },
  { id: 'tenant-iw-102', name: 'Northwind', plan: 'Enterprise', users: 118, status: 'active' },
  { id: 'tenant-iw-103', name: 'Contoso', plan: 'Starter', users: 5, status: 'suspended' },
];

const MOCK_USERS = [
  { id: 'usr_1', name: 'Alex Smith', email: 'alex@acme.com', role: 'Admin', status: 'active' },
  { id: 'usr_2', name: 'Priya Nair', email: 'priya@northwind.com', role: 'Editor', status: 'active' },
  { id: 'usr_3', name: 'James Lee', email: 'james@contoso.com', role: 'Viewer', status: 'invited' },
];

export default function AdminPage() {
  const [section, setSection] = useState<'tenants' | 'users' | 'providers' | 'runtime'>('tenants');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Platform Admin</h1>
        <p className="text-muted-foreground">Operational admin surface for tenants, users, providers, and runtime health.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {(['tenants', 'users', 'providers', 'runtime'] as const).map((item) => (
          <button key={item} onClick={() => setSection(item)} className={`rounded-lg border p-3 text-left transition-colors ${section === item ? 'border-brand bg-brand/5' : 'border-border hover:border-muted-foreground'}`}>
            <div className="text-sm font-medium capitalize">{item}</div>
            <div className="text-xs text-muted-foreground">{section === item ? 'Selected' : 'View'}</div>
          </button>
        ))}
      </div>
      {section === 'tenants' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Tenants</CardTitle>
            <CardDescription>Tenant registry with plan, member count, and status.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_TENANTS.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell className="font-mono text-xs">{tenant.id}</TableCell>
                    <TableCell className="font-medium">{tenant.name}</TableCell>
                    <TableCell>{tenant.plan}</TableCell>
                    <TableCell>{tenant.users}</TableCell>
                    <TableCell><Badge variant={tenant.status === 'active' ? 'default' : 'destructive'}>{tenant.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      {section === 'users' && (
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>User directory with roles and invitation status.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_USERS.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-mono text-xs">{user.id}</TableCell>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    <TableCell>{user.role}</TableCell>
                    <TableCell><Badge variant={user.status === 'active' ? 'default' : 'outline'}>{user.status}</Badge></TableCell>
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
