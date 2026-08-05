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
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ];
  }

  const [owners, total] = await Promise.all([
    prisma.owner.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { estates: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.owner.count({ where }),
  ]);

  return NextResponse.json({ owners, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { name, phone, whatsapp, email, address, notes } = body;

  if (!name || !phone) return NextResponse.json({ error: 'Nom et téléphone requis' }, { status: 400 });

  const owner = await prisma.owner.create({ data: { agencyId, name, phone, whatsapp, email, address, notes } });
  return NextResponse.json(owner, { status: 201 });
}
