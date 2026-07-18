import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const items = await (prisma.functionalityType as any).findMany({ orderBy: { nameFr: 'asc' } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { nameFr, nameAr, nameEn, categoryId, subCategoryId } = await req.json()
  if (!nameFr) return NextResponse.json({ error: 'nameFr requis' }, { status: 400 })
  const item = await (prisma.functionalityType as any).create({ data: { nameFr, nameAr: nameAr || '', nameEn: nameEn || '', categoryId: categoryId || null, subCategoryId: subCategoryId || null } })
  return NextResponse.json(item, { status: 201 })
}
