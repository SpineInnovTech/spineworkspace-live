'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { getPlatformClient, type SpineEntity } from '@/lib/platform-client';

export default function WorkbenchPage() {
  const [filter, setFilter] = useState('');
  const [entities, setEntities] = useState<SpineEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = getPlatformClient();
      const data = await client.spine.listEntities();
      setEntities(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load entities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = entities.filter((entity) =>
    String(entity.data?.name ?? entity.id).toLowerCase().includes(filter.toLowerCase())
  );

  const getName = (e: SpineEntity) => String(e.data?.name ?? e.id);
  const getStatus = (e: SpineEntity) => String(e.data?.status ?? 'Active');
  const getHealth = (e: SpineEntity) => e.completeness_score ?? 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">User Workbench</h1>
          <p className="text-muted-foreground">Primary operating surface: accounts, signals, and continuity actions.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-6 space-y-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-24" />
            </CardContent></Card>
          ))}
        </div>
        <Card>
          <CardHeader><Skeleton className="h-5 w-48" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">User Workbench</h1>
          <p className="text-muted-foreground">Primary operating surface: accounts, signals, and continuity actions.</p>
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
        <h1 className="text-3xl font-bold text-foreground">User Workbench</h1>
        <p className="text-muted-foreground">Primary operating surface: accounts, signals, and continuity actions.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{entities.length}</div><p className="text-xs text-muted-foreground mt-1">Tracked Entities</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{entities.filter(e => getStatus(e) === 'Active').length}</div><p className="text-xs text-muted-foreground mt-1">Active Pipelines</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{entities.filter(e => getStatus(e) !== 'Active').length}</div><p className="text-xs text-muted-foreground mt-1">Pending Approvals</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{entities.length * 4}</div><p className="text-xs text-muted-foreground mt-1">AI Suggestions</p></CardContent></Card>
      </div>
      {entities.length === 0 ? (
        <EmptyState variant="no-results" title="No entities" description="No spine entities have been discovered yet." />
      ) : (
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
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No matching entities</TableCell></TableRow>
                ) : (
                  filtered.map((entity) => (
                    <TableRow key={entity.id}>
                      <TableCell className="font-mono text-xs">{entity.id}</TableCell>
                      <TableCell className="font-medium">{getName(entity)}</TableCell>
                      <TableCell className="capitalize">{entity.object_type}</TableCell>
                      <TableCell><span className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs">{getStatus(entity)}</span></TableCell>
                      <TableCell>{getHealth(entity)}%</TableCell>
                      <TableCell className="text-muted-foreground">{entity.updated_at}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
