import { prisma } from '@/lib/prisma';
import EstateForm from '@/components/admin/EstateForm';

export default async function NewEstatePage() {
  const [owners, categories, propertyTypes, equipmentTypes, functionalityTypes, nearbyTypes, legalPaperTypes] =
    await Promise.all([
      prisma.owner.findMany({ orderBy: { name: 'asc' } }),
      prisma.category.findMany({ orderBy: { order: 'asc' } }),
      prisma.propertyType.findMany({ orderBy: { nameFr: 'asc' }, include: { estateCategories: true } }),
      prisma.equipmentType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.functionalityType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.nearbyType.findMany({ orderBy: { nameFr: 'asc' } }),
      prisma.legalPaperType.findMany({ orderBy: { nameFr: 'asc' } }),
    ]);

  return (
    <EstateForm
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
