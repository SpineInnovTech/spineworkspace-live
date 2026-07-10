import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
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
