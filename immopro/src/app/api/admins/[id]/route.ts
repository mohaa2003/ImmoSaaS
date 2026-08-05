import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !session?.user || (session.user as any).role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { password, ...rest } = body;

  const data: Record<string, unknown> = { ...rest };
  if (password) data.password = await bcrypt.hash(password, 12);

  const result = await prisma.user.updateMany({ where: { id: params.id, agencyId }, data });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const admin = await prisma.user.findFirst({
    where: { id: params.id, agencyId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return NextResponse.json(admin);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !session?.user || (session.user as any).role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const result = await prisma.user.deleteMany({ where: { id: params.id, agencyId } });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
