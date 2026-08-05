import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { bootstrapAgencyDefaults } from '@/lib/bootstrap'

const TRIAL_DAYS = 14

const signupSchema = z.object({
  agencyName: z.string().min(2, "Le nom de l'agence est requis (min. 2 caractères)"),
  name: z.string().min(2, 'Votre nom est requis'),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
})

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = signupSchema.parse(body)

    const email = data.email.toLowerCase().trim()
    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) {
      return NextResponse.json({ error: 'Cet email est déjà utilisé' }, { status: 409 })
    }

    let slug = slugify(data.agencyName) || 'agence'
    const taken = await prisma.agency.findUnique({ where: { slug } })
    if (taken) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`
    }

    const hashed = await bcrypt.hash(data.password, 12)

    const agency = await prisma.agency.create({
      data: {
        name: data.agencyName.trim(),
        slug,
        status: 'PENDING',
        trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
        users: {
          create: {
            name: data.name.trim(),
            email,
            password: hashed,
            role: 'SUPER_ADMIN',
          },
        },
      },
      include: { users: { select: { id: true, email: true, role: true } } },
    })

    try {
      await bootstrapAgencyDefaults(agency.id, agency.name)
    } catch (error) {
      // Roll back the agency so a failed provisioning never leaves a broken tenant.
      await prisma.agency.delete({ where: { id: agency.id } }).catch(() => {})
      console.error('[POST /api/auth/signup] bootstrap failed', error)
      return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }

    return NextResponse.json(
      { success: true, slug: agency.slug, email: agency.users[0].email },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    console.error('[POST /api/auth/signup]', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
