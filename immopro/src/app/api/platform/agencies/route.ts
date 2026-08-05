// src/app/api/platform/agencies/route.ts — platform super admin: list all agencies
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any)?.role !== 'PLATFORM_SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const agencies = await prisma.agency.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            users: true,
            estates: true,
            orders: true,
            demands: true,
            sales: true,
            propertyRequests: true,
          },
        },
      },
    })
    return NextResponse.json(agencies)
  } catch (error) {
    console.error('[GET /api/platform/agencies]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
