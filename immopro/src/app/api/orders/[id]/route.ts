import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const result = await prisma.order.updateMany({
    where: { id: params.id, agencyId },
    data: body,
  });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const order = await prisma.order.findFirst({
    where: { id: params.id, agencyId },
    include: { estate: true, client: true },
  });
  return NextResponse.json(order);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const result = await prisma.order.deleteMany({ where: { id: params.id, agencyId } });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
