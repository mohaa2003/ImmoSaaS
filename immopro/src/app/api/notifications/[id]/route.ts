import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const agencyId = (session.user as any)?.agencyId as string | undefined;
  if (!agencyId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  if (params.id === 'all') {
    await prisma.notification.updateMany({ where: { agencyId, isRead: false }, data: { isRead: true } });
    return NextResponse.json({ success: true });
  }

  const result = await prisma.notification.updateMany({
    where: { id: params.id, agencyId },
    data: { isRead: true },
  });
  if (result.count === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const notification = await prisma.notification.findFirst({ where: { id: params.id, agencyId } });
  return NextResponse.json(notification);
}
