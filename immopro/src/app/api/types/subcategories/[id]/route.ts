import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { nameFr, nameAr, nameEn, order } = await req.json()
  const data: Record<string, any> = {}
  if (nameFr !== undefined) data.nameFr = nameFr
  if (nameAr !== undefined) data.nameAr = nameAr
  if (nameEn !== undefined) data.nameEn = nameEn
  if (order !== undefined) data.order = order

  try {
    const subCategory = await prisma.typeSubCategory.update({
      where: { id: params.id },
      data,
    })
    return NextResponse.json(subCategory)
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return NextResponse.json({ error: 'Un sous-catégorie avec ce nom existe déjà' }, { status: 409 })
    }
    throw e
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.typeSubCategory.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
