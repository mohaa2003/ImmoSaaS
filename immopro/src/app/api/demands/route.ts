import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendNewDemandNotification } from '@/lib/email'
import { z } from 'zod'

const demandSchema = z.object({
  name: z.string().min(2),
  whatsapp: z.string().min(8),
  description: z.string().min(3, 'La description doit contenir au moins 3 caractères'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = demandSchema.parse(body)

    // Create or find client automatically
    let client = await prisma.client.findFirst({
      where: { whatsapp: data.whatsapp },
    })
    if (!client) {
      client = await prisma.client.create({
        data: { name: data.name, whatsapp: data.whatsapp },
      })
    }

    const demand = await prisma.demand.create({
      data: {
        clientId: client.id,
        name: data.name,
        whatsapp: data.whatsapp,
        description: data.description,
        status: 'NEW',
      },
    })

    await prisma.notification.create({
      data: {
        type: 'NEW_DEMAND',
        titleFr: 'Nouvelle demande libre',
        message: `${data.name} (${data.whatsapp}): ${data.description.slice(0, 80)}`,
        link: '/admin/demands',
      },
    })

    try {
      await sendNewDemandNotification({
        name: data.name,
        whatsapp: data.whatsapp,
        description: data.description,
      })
      console.log('[demands] Email sent for:', data.name)
    } catch (emailErr) {
      console.error('[demands] Email failed:', emailErr)
    }

    return NextResponse.json(demand, { status: 201 })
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

  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const [demands, total] = await Promise.all([
      prisma.demand.findMany({
        where,
        include: { client: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.demand.count({ where }),
    ])

    return NextResponse.json({ demands, total })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
