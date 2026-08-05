import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'
import { sendNewOrderNotification } from '@/lib/email'
import { z } from 'zod'

const orderSchema = z.object({
  estateId: z.string(),
  name: z.string().min(2),
  whatsapp: z.string().min(8),
})

export async function POST(req: NextRequest) {
  try {
    const agencyId = await resolveAgencyId()
    if (!agencyId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const body = await req.json()
    const data = orderSchema.parse(body)

    const estate = await prisma.estate.findFirst({
      where: { id: data.estateId, agencyId },
      select: { titleFr: true },
    })
    if (!estate) return NextResponse.json({ error: 'Estate not found' }, { status: 404 })

    // Create or find client automatically
    let client = await prisma.client.findFirst({
      where: { whatsapp: data.whatsapp, agencyId },
    })
    if (!client) {
      client = await prisma.client.create({
        data: { name: data.name, whatsapp: data.whatsapp, agencyId },
      })
    }

    const order = await prisma.order.create({
      data: {
        agencyId,
        estateId: data.estateId,
        clientId: client.id,
        name: data.name,
        whatsapp: data.whatsapp,
        status: 'NEW',
      },
    })

    await prisma.notification.create({
      data: {
        agencyId,
        type: 'NEW_ORDER',
        titleFr: 'Nouvelle demande d\'appel',
        message: `${data.name} (${data.whatsapp}) sur "${estate.titleFr}"`,
        link: '/admin/orders',
      },
    })

    try {
      await sendNewOrderNotification({
        name: data.name,
        whatsapp: data.whatsapp,
        estateTitle: estate.titleFr,
        estateId: data.estateId,
      })
      console.log('[orders] Email sent for:', data.name)
    } catch (emailErr) {
      console.error('[orders] Email failed:', emailErr)
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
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
    const status = searchParams.get('status')

    const where: any = { agencyId }
    if (status) where.status = status

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          estate: {
            select: { id: true, titleFr: true, city: true, slug: true, images: { take: 1, where: { isPrimary: true } } }
          },
          client: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({ orders, total })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
