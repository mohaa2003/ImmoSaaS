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
    const { categoryIds, ...rest } = body

    const existing = await prisma.propertyType.findFirst({ where: { id: params.id, agencyId }, select: { id: true } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Update scalar fields
    const item = await prisma.propertyType.update({ where: { id: params.id }, data: rest })

    // Sync category associations if provided
    if (categoryIds !== undefined) {
      await prisma.propertyTypeCategory.deleteMany({ where: { propertyTypeId: params.id } })
      if (categoryIds.length > 0) {
        await prisma.propertyTypeCategory.createMany({
          data: categoryIds.map((cid: string) => ({ propertyTypeId: params.id, categoryId: cid })),
        })
      }
    }

    // Return with associations
    const result = await prisma.propertyType.findUnique({
      where: { id: params.id },
      include: {
        estateCategories: { include: { category: true } },
      },
    })
    return NextResponse.json(result)
  } catch (error: any) {
    console.error('[PATCH /api/types/property/[id]]', error)
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const result = await prisma.propertyType.deleteMany({ where: { id: params.id, agencyId } })
    if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[DELETE /api/types/property/[id]]', error)
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 })
  }
}
