import { NextResponse } from 'next/server';

/**
 * GET /api/capabilities/discover
 *
 * Auth: checks the iw_session cookie or Authorization header.
 */
export async function GET(request: Request) {
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const hasSession = cookieHeader.includes('iw_session=');
    const authHeader = request.headers.get('authorization');
    const hasBearerToken = authHeader?.startsWith('Bearer ');

    if (!hasSession && !hasBearerToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const capabilities = [
      {
        id: 'sell-deal',
        name: 'Sell Deal',
        description: 'Close a sales opportunity',
        domain: 'revenue',
        icon: '💰',
      },
      {
        id: 'monitor-health',
        name: 'Monitor Customer Health',
        description: 'Assess customer health and risks',
        domain: 'csm',
        icon: '💚',
      },
      {
        id: 'collect-payment',
        name: 'Collect Payment',
        description: 'Process payment collection',
        domain: 'finance',
        icon: '💳',
      },
    ];

    return NextResponse.json({ success: true, capabilities });
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
