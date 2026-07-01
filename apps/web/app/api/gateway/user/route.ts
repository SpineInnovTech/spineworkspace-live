import { getSession } from '@/lib/clerk-auth'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      avatar: session.user.avatar,
      createdAt: new Date(),
    })
  } catch (error) {
    console.error('[gateway/user]', error)
    return NextResponse.json({ error: 'Failed to get user' }, { status: 500 })
  }
}
