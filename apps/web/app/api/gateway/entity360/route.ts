import { requireAuth } from '@/lib/clerk-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    await requireAuth()

    const { userId, orgId } = await req.json()

    if (!userId || !orgId) {
      return NextResponse.json({ error: 'Missing userId or orgId' }, { status: 400 })
    }

    // In a real app, this would trigger the Spine hydration pipeline
    // For now, return mock data
    return NextResponse.json({
      userId,
      orgId,
      data: {
        customers: 156,
        opportunities: 23,
        tickets: 8,
        documents: 342,
      },
      lastHydrated: new Date(),
    })
  } catch (error) {
    console.error('[gateway/entity360]', error)
    return NextResponse.json({ error: 'Failed to hydrate entity360' }, { status: 500 })
  }
}
