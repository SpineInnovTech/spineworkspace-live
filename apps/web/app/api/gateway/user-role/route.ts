import { requireAuth } from '@/lib/clerk-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    await requireAuth()

    const userId = req.nextUrl.searchParams.get('userId')
    const orgId = req.nextUrl.searchParams.get('orgId')

    if (!userId || !orgId) {
      return NextResponse.json({ error: 'Missing userId or orgId' }, { status: 400 })
    }

    // In a real app, fetch from database
    // For now, return a mock role
    return NextResponse.json({
      userId,
      orgId,
      role: 'admin',
      permissions: ['read:workspace', 'write:workspace', 'read:reports', 'manage:team'],
      team: {
        id: `team-${orgId}`,
        name: 'Core Team',
        orgId,
      },
    })
  } catch (error) {
    console.error('[gateway/user-role]', error)
    return NextResponse.json({ error: 'Failed to get user role' }, { status: 500 })
  }
}
