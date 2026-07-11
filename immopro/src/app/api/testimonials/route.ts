// src/app/api/testimonials/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        name: true,
        role: true,
        textFr: true,
        textAr: true,
        textEn: true,
        rating: true,
      },
    })
    return NextResponse.json({ testimonials })
  } catch {
    return NextResponse.json({ testimonials: [] }, { status: 500 })
  }
}
