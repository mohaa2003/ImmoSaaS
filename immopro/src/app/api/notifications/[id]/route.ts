import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (params.id === 'all') {
    await prisma.notification.updateMany({ data: { isRead: true } });
    return NextResponse.json({ success: true });
  }

  const notification = await prisma.notification.update({
    where: { id: params.id },
    data: { isRead: true },
  });
  return NextResponse.json(notification);
}
