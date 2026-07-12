import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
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
