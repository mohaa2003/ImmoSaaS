import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EstateForm from '@/components/admin/EstateForm';

export default async function EditEstatePage({ params }: { params: { id: string } }) {
  const [estate, owners, categories, typeCategories] =
    await Promise.all([
      prisma.estate.findUnique({
        where: { id: params.id },
        include: {
          images: true,
          properties: true,
          equipments: true,
          functionalities: true,
          nearbyPlaces: true,
          legalPapers: true,
        },
      }),
      prisma.owner.findMany({ orderBy: { name: 'asc' } }),
      prisma.category.findMany({ orderBy: { order: 'asc' } }),
      prisma.typeCategory.findMany({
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
