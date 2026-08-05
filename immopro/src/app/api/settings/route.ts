import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { resolveAgencyId } from '@/lib/tenant'

export async function GET() {
  try {
    const agencyId = await resolveAgencyId()
    if (!agencyId) return NextResponse.json({})
    const settings = await prisma.siteSettings.findMany({ where: { agencyId } })
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
    return NextResponse.json(map)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if ((session.user as any)?.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await request.json()
    const entries = Object.entries(body) as [string, string][]

    await Promise.all(
      entries.map(([key, value]) =>
        prisma.siteSettings.upsert({
          where: { agencyId_key: { agencyId, key } },
          update: { value: String(value) },
          create: { agencyId, key, value: String(value) },
        })
      )
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  }
}
