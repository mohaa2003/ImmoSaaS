import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import AdminEstatesClient from '@/components/admin/AdminEstatesClient';

export const dynamic = 'force-dynamic';

export default async function AdminEstatesPage() {
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId as string | undefined;

  const [rawEstates, categories] = await Promise.all([
    prisma.estate.findMany({
      where: { agencyId: agencyId || 'none' },
      include: {
        images: { take: 1 },
        category: true,
        owner: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ where: { agencyId: agencyId || 'none' }, orderBy: { order: 'asc' } }),
  ]);

  // Serialize Decimal fields to plain numbers for Client Component
  const estates = rawEstates.map((e) => ({
    ...e,
    price: e.price ? Number(e.price) : null,
    priceUnit: e.priceUnit || 'DA',
    surface: e.surface ? Number(e.surface) : null,
    latitude: e.latitude ? Number(e.latitude) : null,
    longitude: e.longitude ? Number(e.longitude) : null,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }));

  return <AdminEstatesClient estates={estates} categories={categories} />;
}
