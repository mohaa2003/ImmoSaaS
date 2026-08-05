import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { notFound } from 'next/navigation';
import EstateForm from '@/components/admin/EstateForm';

export default async function EditEstatePage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId as string | undefined;

  const [estate, owners, categories, typeCategories] =
    await Promise.all([
      prisma.estate.findFirst({
        where: { id: params.id, agencyId: agencyId || 'none' },
        include: {
          images: true,
          properties: true,
          equipments: true,
          functionalities: true,
          nearbyPlaces: true,
          legalPapers: true,
        },
      }),
      prisma.owner.findMany({ where: { agencyId: agencyId || 'none' }, orderBy: { name: 'asc' } }),
      prisma.category.findMany({ where: { agencyId: agencyId || 'none' }, orderBy: { order: 'asc' } }),
      prisma.typeCategory.findMany({
        where: { agencyId: agencyId || 'none' },
        orderBy: { order: 'asc' },
        include: {
          properties: { orderBy: { nameFr: 'asc' }, include: { estateCategories: { include: { category: true } }, subCategory: true } },
          equipmentTypes: { orderBy: { nameFr: 'asc' }, include: { subCategory: true } },
          functionalityTypes: { orderBy: { nameFr: 'asc' }, include: { subCategory: true } },
          nearbyTypes: { orderBy: { nameFr: 'asc' }, include: { subCategory: true } },
          legalPaperTypes: { orderBy: { nameFr: 'asc' }, include: { subCategory: true } },
        },
      }),
    ]);

  if (!estate) notFound();

  const serialized = {
    ...estate,
    price: estate.price ? Number(estate.price) : null,
    priceUnit: estate.priceUnit || 'DA',
    surface: estate.surface ? Number(estate.surface) : null,
    createdAt: estate.createdAt.toISOString(),
    updatedAt: estate.updatedAt.toISOString(),
  };

  return (
    <EstateForm
      estate={serialized as Record<string, unknown>}
      owners={owners}
      categories={categories}
      typeCategories={typeCategories as any}
    />
  );
}
