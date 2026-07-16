import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const category = await prisma.typeCategory.update({ where: { id: params.id }, data: body })
  return NextResponse.json(category)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const category = await prisma.typeCategory.findUnique({ where: { id: params.id } })
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (category.isSystem) return NextResponse.json({ error: 'Cannot delete system category' }, { status: 400 })

  const otherCategory = await prisma.typeCategory.findUnique({ where: { slug: 'autre' } })
  if (!otherCategory) return NextResponse.json({ error: 'Other category not found' }, { status: 500 })

  // Reassign all items from this category to "Autre"
  await prisma.propertyType.updateMany({ where: { categoryId: params.id }, data: { categoryId: otherCategory.id } })
  await prisma.equipmentType.updateMany({ where: { categoryId: params.id }, data: { categoryId: otherCategory.id } })
  await prisma.functionalityType.updateMany({ where: { categoryId: params.id }, data: { categoryId: otherCategory.id } })
  await prisma.nearbyType.updateMany({ where: { categoryId: params.id }, data: { categoryId: otherCategory.id } })
  await prisma.legalPaperType.updateMany({ where: { categoryId: params.id }, data: { categoryId: otherCategory.id } })

  await prisma.typeCategory.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
