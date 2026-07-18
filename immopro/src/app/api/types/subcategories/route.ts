import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const subCategories = await prisma.typeSubCategory.findMany({
    orderBy: { order: 'asc' },
    include: {
      category: true,
      properties: { orderBy: { nameFr: 'asc' } },
      equipmentTypes: { orderBy: { nameFr: 'asc' } },
      functionalityTypes: { orderBy: { nameFr: 'asc' } },
      nearbyTypes: { orderBy: { nameFr: 'asc' } },
      legalPaperTypes: { orderBy: { nameFr: 'asc' } },
    },
  })
  return NextResponse.json(subCategories)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { nameFr, nameAr, nameEn, categoryId } = await req.json()
  if (!nameFr) return NextResponse.json({ error: 'nameFr requis' }, { status: 400 })
  if (!categoryId) return NextResponse.json({ error: 'categoryId requis' }, { status: 400 })

  const maxOrder = await prisma.typeSubCategory.aggregate({ _max: { order: true }, where: { categoryId } })

  try {
    const subCategory = await prisma.typeSubCategory.create({
      data: {
        nameFr,
        nameAr: nameAr || '',
        nameEn: nameEn || '',
        categoryId,
        order: (maxOrder._max.order ?? -1) + 1,
      },
    })
    return NextResponse.json(subCategory, { status: 201 })
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return NextResponse.json({ error: 'Un sous-catégorie avec ce nom existe déjà dans cette catégorie' }, { status: 409 })
    }
    throw e
  }
}
