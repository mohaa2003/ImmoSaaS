import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'

const saleSchema = z.object({
  estateId: z.string().min(1, 'Le bien est requis'),
  clientId: z.string().optional().nullable(),
  salePrice: z.number().positive('Le prix doit être positif'),
  commissionType: z.enum(['FIXED', 'PERCENTAGE']).optional().default('FIXED'),
  commissionRate: z.number().optional().nullable(),
  commission: z.number().nonnegative(),
  notes: z.string().optional().default(''),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const data = saleSchema.parse(body)
    const netRevenue = data.salePrice - data.commission

    // Get estate transaction type
    const estate = await prisma.estate.findFirst({
      where: { id: data.estateId, agencyId },
      select: { transaction: true },
    })
    if (!estate) return NextResponse.json({ error: 'Bien introuvable' }, { status: 404 })

    const sale = await prisma.sale.create({
      data: {
        agencyId,
        estateId: data.estateId,
        clientId: data.clientId || null,
        transaction: estate.transaction,
        salePrice: data.salePrice,
        commission: data.commission,
        commissionRate: data.commissionRate || null,
        netRevenue,
        notes: data.notes || '',
        status: 'COMPLETED',
      },
      include: {
        estate: { select: { id: true, titleFr: true, city: true, transaction: true } },
        client: true,
      },
    })

    // Mark estate as sold/rented
    await prisma.estate.update({
      where: { id: data.estateId },
      data: { status: estate.transaction === 'SALE' ? 'SOLD' : 'RENTED' },
    })

    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = parseInt(searchParams.get('limit') || '50')

    const [sales, total, agg] = await Promise.all([
      prisma.sale.findMany({
        where: { agencyId },
        include: {
          estate: { select: { id: true, titleFr: true, city: true, transaction: true } },
          client: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.sale.count({ where: { agencyId } }),
      prisma.sale.aggregate({
        where: { agencyId },
        _sum: { salePrice: true, commission: true, netRevenue: true },
        _count: true,
      }),
    ])

    return NextResponse.json({
      sales: sales.map(s => ({
        ...s,
        salePrice: Number(s.salePrice),
        commission: Number(s.commission),
        netRevenue: Number(s.netRevenue),
        commissionRate: s.commissionRate ? Number(s.commissionRate) : null,
        createdAt: s.createdAt.toISOString(),
      })),
      totals: {
        salePrice: Number(agg._sum.salePrice || 0),
        commission: Number(agg._sum.commission || 0),
        netRevenue: Number(agg._sum.netRevenue || 0),
        count: agg._count,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
