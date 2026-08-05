import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const body = await req.json()
    console.log('[PATCH /api/types/equipment/[id]]', params.id, body)
    const result = await (prisma.equipmentType as any).updateMany({ where: { id: params.id, agencyId }, data: body })
    if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const item = await (prisma.equipmentType as any).findFirst({ where: { id: params.id, agencyId } })
    return NextResponse.json(item)
  } catch (error: any) {
    console.error('[PATCH /api/types/equipment/[id]] ERROR', params.id, error?.message)
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const result = await (prisma.equipmentType as any).deleteMany({ where: { id: params.id, agencyId } })
    if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[DELETE /api/types/equipment/[id]]', error)
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 })
  }
}
