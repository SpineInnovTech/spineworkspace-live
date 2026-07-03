import { requireAuth } from '@/lib/clerk-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    await requireAuth()

    const userId = req.nextUrl.searchParams.get('userId')
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
    }

    // In a real app, fetch from database
    // For now, return a mock organization
    return NextResponse.json({
      id: `org-${userId}`,
      name: 'Demo Organization',
      slug: 'demo-org',
      createdAt: new Date(),
    })
  } catch (error) {
    console.error('[gateway/organization]', error)
    return NextResponse.json({ error: 'Failed to get organization' }, { status: 500 })
  }
}
