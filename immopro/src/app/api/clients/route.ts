import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const search = searchParams.get('search') || '';

  const where: any = { agencyId };
  if (search) {
    where.OR = [
        { name: { contains: search, mode: 'insensitive' as const } },
        { whatsapp: { contains: search } },
      ];
  }

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { orders: true, demands: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.client.count({ where }),
  ]);

  return NextResponse.json({ clients, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { name, whatsapp, phone, notes } = body;
  if (!name || !whatsapp) return NextResponse.json({ error: 'Nom et whatsapp requis' }, { status: 400 });

  const client = await prisma.client.create({ data: { agencyId, name, whatsapp, phone, notes } });
  return NextResponse.json(client, { status: 201 });
}
