import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendPropertyRequestNotification } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      title, categoryId, transaction, price, city, district, address,
      surface, rooms, bedrooms, bathrooms, description, locationUrl,
      ownerName, ownerPhone, ownerWhatsapp, ownerEmail,
      data,
    } = body

    if (!title || !transaction || !city || !ownerName || !ownerPhone) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
    }

    const request = await prisma.propertyRequest.create({
      data: {
        title,
        categoryId: categoryId || null,
        transaction,
        price: price ? Number(price) : null,
        city,
        district: district || null,
        address: address || null,
        surface: surface ? Number(surface) : null,
        rooms: rooms ? Number(rooms) : null,
        bedrooms: bedrooms ? Number(bedrooms) : null,
        bathrooms: bathrooms ? Number(bathrooms) : null,
        description: description || null,
        locationUrl: locationUrl || null,
        ownerName,
        ownerPhone,
        ownerWhatsapp: ownerWhatsapp || null,
        ownerEmail: ownerEmail || null,
        data: data || null,
      },
    })

    await prisma.notification.create({
      data: {
        type: 'PROPERTY_REQUEST',
        titleFr: 'Nouvelle annonce déposée',
        message: `${ownerName} a déposé une annonce pour "${title}" à ${city}`,
        link: '/admin/property-requests',
      },
    })

    sendPropertyRequestNotification({
      ownerName,
      ownerPhone,
      title,
      city,
      transaction,
      price: price ? Number(price) : undefined,
    }).catch(() => {})

    return NextResponse.json(request, { status: 201 })
  } catch (error) {
    console.error('[property-requests] POST error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  const where = status ? { status: status as any } : {}

  const [requests, total] = await Promise.all([
    prisma.propertyRequest.findMany({
      where,
      include: { category: true, estate: { select: { slug: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.propertyRequest.count({ where }),
  ])

  return NextResponse.json({ requests, total })
}
