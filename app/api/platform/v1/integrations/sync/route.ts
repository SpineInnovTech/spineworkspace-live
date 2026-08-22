import { NextResponse } from 'next/server';
import { updateConnectionStatus, getConnectionById } from '@/lib/integrations-store';

export async function POST(request: Request) {
  try {
    const { connectionId } = await request.json();
    if (!connectionId) {
      return NextResponse.json({ error: 'Missing connectionId' }, { status: 400 });
    }

    const connection = getConnectionById(connectionId);
    if (!connection) {
      return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    }

    // Update timestamp and sync status
    const updated = updateConnectionStatus(connectionId, 'active', new Date().toISOString(), {
      lastSyncStatus: 'synced_success',
      lastSyncedEntitiesCount: Math.floor(Math.random() * 15) + 3,
    });

    return NextResponse.json({
      success: true,
      connection: updated,
    });
  } catch (err: any) {
    console.error('Sync error:', err);
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
