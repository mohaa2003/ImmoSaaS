import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const owner = await prisma.owner.findUnique({
    where: { id: params.id },
    include: { estates: { include: { images: { take: 1 }, category: true }, orderBy: { createdAt: 'desc' } } },
  });
  if (!owner) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(owner);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const owner = await prisma.owner.update({ where: { id: params.id }, data: body });
  return NextResponse.json(owner);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await prisma.owner.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
