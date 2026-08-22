import { NextResponse } from 'next/server';
import { deleteConnection } from '@/lib/integrations-store';

export async function POST(request: Request) {
  try {
    const { connectionId } = await request.json();
    if (!connectionId) {
      return NextResponse.json({ error: 'Missing connectionId' }, { status: 400 });
    }

    const deleted = deleteConnection(connectionId);
    if (!deleted) {
      return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Connection revoked and authorizationRef invalidated.',
      connectionId,
    });
  } catch (err: any) {
    console.error('Disconnect error:', err);
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
