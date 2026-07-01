import { requireAuth } from '@/lib/clerk-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    await requireAuth()

    const orgId = req.nextUrl.searchParams.get('orgId')
    if (!orgId) {
      return NextResponse.json({ error: 'Missing orgId' }, { status: 400 })
    }

    // In a real app, fetch from database
    // For now, return mock connected apps
    return NextResponse.json([
      {
        id: 'app-1',
        orgId,
        name: 'ChatGPT',
        provider: 'openai',
        status: 'connected',
        lastSync: new Date(),
      },
      {
        id: 'app-2',
        orgId,
        name: 'HubSpot',
        provider: 'hubspot',
        status: 'connected',
        lastSync: new Date(),
      },
    ])
  } catch (error) {
    console.error('[gateway/connected-apps]', error)
    return NextResponse.json({ error: 'Failed to get connected apps' }, { status: 500 })
  }
}
