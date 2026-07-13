import { NextResponse } from 'next/server';

/**
 * GET /api/integrations
 *
 * Auth: checks the iw_session cookie (set by client after Descope auth).
 * For API clients, also accepts an Authorization header with a Descope JWT.
 */
export async function GET(request: Request) {
  try {
    // Check cookie-based session
    const cookieHeader = request.headers.get('cookie') || '';
    const hasSession = cookieHeader.includes('iw_session=');

    // Also accept Bearer token from Authorization header
    const authHeader = request.headers.get('authorization');
    const hasBearerToken = authHeader?.startsWith('Bearer ');

    if (!hasSession && !hasBearerToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integrations = [
      {
        id: 'salesforce',
        name: 'Salesforce',
        status: 'connected',
        lastSync: '2026-07-10T14:00:00Z',
        entities: ['Account', 'Opportunity', 'Contact'],
      },
      {
        id: 'hubspot',
        name: 'HubSpot',
        status: 'available',
        lastSync: null,
        entities: [],
      },
      {
        id: 'sap',
        name: 'SAP',
        status: 'available',
        lastSync: null,
        entities: [],
      },
    ];

    return NextResponse.json({ success: true, integrations });
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
