'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Bell, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

type Notification = { id: string; title: string; description: string; status: 'info' | 'success' | 'warning' | 'error'; timestamp: string };

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Salesforce connected', description: 'Connected successfully with read access.', status: 'success', timestamp: '2 min ago' },
  { id: '2', title: 'Governance review pending', description: 'Proposal #1024 requires approval.', status: 'warning', timestamp: '18 min ago' },
  { id: '3', title: 'Pipeline hydration failed', description: 'HubSpot ingestion failed for account stream.', status: 'error', timestamp: '1 hr ago' },
  { id: '4', title: 'Schema discovery complete', description: 'Discovered 142 fields across 12 entities.', status: 'info', timestamp: '2 hr ago' },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const statusIcon = (status: Notification['status']) => {
    if (status === 'success') return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    if (status === 'warning') return <AlertCircle className="h-4 w-4 text-amber-600" />;
    if (status === 'error') return <XCircle className="h-4 w-4 text-red-600" />;
    return <Bell className="h-4 w-4 text-blue-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground">Governance alerts, pipeline events, and connection state changes.</p>
        </div>
        <Button variant="outline" onClick={() => setNotifications([])} disabled={!notifications.length}>Mark all as read</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notifications.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No notifications.</TableCell></TableRow>
              ) : (
                notifications.map((notification) => (
                  <TableRow key={notification.id}>
                    <TableCell>{statusIcon(notification.status)}</TableCell>
                    <TableCell className="font-medium">{notification.title}</TableCell>
                    <TableCell className="text-muted-foreground">{notification.description}</TableCell>
                    <TableCell className="text-muted-foreground">{notification.timestamp}</TableCell>
                    <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => setNotifications((prev) => prev.filter((item) => item.id !== notification.id))}>Dismiss</Button></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
