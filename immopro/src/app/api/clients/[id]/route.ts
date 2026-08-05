import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const client = await prisma.client.findFirst({
    where: { id: params.id, agencyId },
    include: {
      orders: { include: { estate: { include: { images: { take: 1 } } } }, orderBy: { createdAt: 'desc' } },
      demands: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(client);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const result = await prisma.client.updateMany({ where: { id: params.id, agencyId }, data: body });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const client = await prisma.client.findFirst({ where: { id: params.id, agencyId } });
  return NextResponse.json(client);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const result = await prisma.client.deleteMany({ where: { id: params.id, agencyId } });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
