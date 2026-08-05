import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'

export async function GET() {
  const agencyId = await resolveAgencyId()
  if (!agencyId) return NextResponse.json([])
  const items = await (prisma.functionalityType as any).findMany({ where: { agencyId }, orderBy: { nameFr: 'asc' } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { nameFr, nameAr, nameEn, categoryId, subCategoryId } = await req.json()
  if (!nameFr) return NextResponse.json({ error: 'nameFr requis' }, { status: 400 })
  try {
    const item = await (prisma.functionalityType as any).create({ data: { agencyId, nameFr, nameAr: nameAr || '', nameEn: nameEn || '', categoryId: categoryId || null, subCategoryId: subCategoryId || null } })
    return NextResponse.json(item, { status: 201 })
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Un attribut avec ce nom existe déjà' }, { status: 409 })
    }
    console.error('[POST /api/types/functionality]', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
