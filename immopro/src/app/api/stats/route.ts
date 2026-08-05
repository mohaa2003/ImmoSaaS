// src/app/api/stats/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { searchParams } = new URL(req.url)
    const period = searchParams.get('period') || 'month' // week | month | year

    const now = new Date()
    const periodStart = new Date()
    if (period === 'week') periodStart.setDate(now.getDate() - 7)
    else if (period === 'month') periodStart.setMonth(now.getMonth() - 1)
    else if (period === 'year') periodStart.setFullYear(now.getFullYear() - 1)

    const [
      totalEstates,
      availableEstates,
      totalClients,
      totalOwners,
      newOrders,
      newDemands,
      salesData,
      estatesByCategory,
      recentOrders,
    ] = await Promise.all([
      prisma.estate.count({ where: { agencyId } }),
      prisma.estate.count({ where: { status: 'AVAILABLE', agencyId } }),
      prisma.client.count({ where: { agencyId } }),
      prisma.owner.count({ where: { agencyId } }),
      prisma.order.count({ where: { status: 'NEW', agencyId } }),
      prisma.demand.count({ where: { status: 'NEW', agencyId } }),
      prisma.sale.aggregate({
        where: { saleDate: { gte: periodStart }, status: 'COMPLETED', agencyId },
        _sum: { salePrice: true, commission: true, netRevenue: true },
        _count: true,
      }),
      prisma.category.findMany({
        where: { agencyId },
        select: {
          nameFr: true,
          _count: { select: { estates: true } },
        },
      }),
      prisma.order.findMany({
        where: { status: 'NEW', agencyId },
        include: {
          estate: { select: { titleFr: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ])

    // Build sales by period (last 6 time units)
    const salesByPeriod: Array<{ period: string; count: number; revenue: number; commission: number }> = []
    for (let i = 5; i >= 0; i--) {
      const start = new Date()
      const end = new Date()
      let label = ''

      if (period === 'week') {
        start.setDate(now.getDate() - (i + 1) * 7)
        end.setDate(now.getDate() - i * 7)
        label = `S-${i}`
      } else if (period === 'month') {
        start.setMonth(now.getMonth() - (i + 1))
        end.setMonth(now.getMonth() - i)
        label = start.toLocaleDateString('fr-DZ', { month: 'short' })
      } else {
        start.setFullYear(now.getFullYear() - (i + 1))
        end.setFullYear(now.getFullYear() - i)
        label = start.getFullYear().toString()
      }

      const s = await prisma.sale.aggregate({
        where: { saleDate: { gte: start, lt: end }, status: 'COMPLETED', agencyId },
        _sum: { salePrice: true, commission: true },
        _count: true,
      })

      salesByPeriod.push({
        period: label,
        count: s._count,
        revenue: Number(s._sum.salePrice || 0),
        commission: Number(s._sum.commission || 0),
      })
    }

    return NextResponse.json({
      totalEstates,
      availableEstates,
      totalClients,
      totalOwners,
      newOrders,
      newDemands,
      totalSales: salesData._count,
      totalRevenue: Number(salesData._sum.salePrice || 0),
      totalCommission: Number(salesData._sum.commission || 0),
      netRevenue: Number(salesData._sum.netRevenue || 0),
      salesByPeriod,
      estatesByCategory: estatesByCategory.map((c) => ({
        category: c.nameFr,
        count: c._count.estates,
      })),
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        name: o.name,
        whatsapp: o.whatsapp,
        estateTitle: o.estate.titleFr,
        createdAt: o.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error('[GET /api/stats]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
