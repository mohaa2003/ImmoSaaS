// src/app/api/platform/agencies/[id]/route.ts — platform super admin: update agency status
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'

const statusSchema = z.object({
  status: z.enum(['PENDING', 'ACTIVE', 'LOCKED']),
})

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any)?.role !== 'PLATFORM_SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { status } = statusSchema.parse(body)

    const agency = await prisma.agency.findUnique({ where: { id: params.id } })
    if (!agency) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Reactivating a suspended agency restarts a fresh trial window.
    const data: Prisma.AgencyUpdateInput = { status }
    if (status === 'ACTIVE' && agency.status === 'LOCKED') {
      data.trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    }

    const updated = await prisma.agency.update({
      where: { id: params.id },
      data,
    })
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    console.error(`[PATCH /api/platform/agencies/${params.id}]`, error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
