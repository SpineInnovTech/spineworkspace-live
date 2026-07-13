import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/capabilities/execute
 *
 * Auth: checks the iw_session cookie or Authorization header.
 */
export async function POST(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const hasSession = cookieHeader.includes('iw_session=');
    const authHeader = request.headers.get('authorization');
    const hasBearerToken = authHeader?.startsWith('Bearer ');

    if (!hasSession && !hasBearerToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { capabilityId, entityId, context } = body;

    if (!capabilityId || !entityId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Simulate capability execution
    const executionId = `exec_${Date.now()}`;
    
    return NextResponse.json({
      success: true,
      executionId,
      status: 'pending',
      capabilityId,
      entityId,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
