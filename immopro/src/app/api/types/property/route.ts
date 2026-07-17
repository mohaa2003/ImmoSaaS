import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const items = await prisma.propertyType.findMany({
    orderBy: { nameFr: 'asc' },
    include: {
      estateCategories: {
        include: { category: true },
      },
    },
  })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { nameFr, nameAr, nameEn, categoryId, categoryIds, valueType } = await req.json()
  if (!nameFr) return NextResponse.json({ error: 'nameFr requis' }, { status: 400 })

  const ids = categoryIds || (categoryId ? [categoryId] : [])

  const item = await prisma.propertyType.create({
    data: {
      nameFr,
      nameAr: nameAr || '',
      nameEn: nameEn || '',
      valueType: valueType || 'text',
      categoryId: categoryId || null,
      estateCategories: ids.length > 0 ? {
        create: ids.map((cid: string) => ({ categoryId: cid })),
      } : undefined,
    },
    include: {
      estateCategories: { include: { category: true } },
    },
  })
  return NextResponse.json(item, { status: 201 })
}
