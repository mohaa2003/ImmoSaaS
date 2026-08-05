import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'
import { z } from 'zod'

export async function GET() {
  try {
    const agencyId = await resolveAgencyId()
    if (!agencyId) return NextResponse.json([])
    const categories = await prisma.category.findMany({
      where: { agencyId },
      include: { _count: { select: { estates: true } } },
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(categories)
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

const categorySchema = z.object({
  nameFr: z.string().min(1, 'Le nom est requis'),
  nameAr: z.string().optional().default(''),
  nameEn: z.string().optional().default(''),
  icon: z.string().optional().default('🏠'),
  order: z.number().int().optional().default(0),
})

function slugify(str: string) {
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const data = categorySchema.parse(body)
    const category = await prisma.category.create({
      data: { ...data, agencyId, slug: slugify(data.nameFr) },
    })
    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
