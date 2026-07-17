import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EstateForm from '@/components/admin/EstateForm';

export default async function EditEstatePage({ params }: { params: { id: string } }) {
  const [estate, owners, categories, propertyTypes, equipmentTypes, functionalityTypes, nearbyTypes, legalPaperTypes] =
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
      prisma.propertyType.findMany({ orderBy: { nameFr: 'asc' }, include: { estateCategories: true } }),
      prisma.equipmentType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.functionalityType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.nearbyType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.legalPaperType.findMany({ orderBy: { nameFr: 'asc' } }),
    ]);

  if (!estate) notFound();

  // Serialize for client component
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
      propertyTypes={propertyTypes}
      equipmentTypes={equipmentTypes}
      functionalityTypes={functionalityTypes}
      nearbyTypes={nearbyTypes}
      legalPaperTypes={legalPaperTypes}
    />
  );
}
