import { prisma } from '@/lib/prisma';
import EstateForm from '@/components/admin/EstateForm';

export default async function NewEstatePage() {
  const [owners, categories, typeCategories] =
    await Promise.all([
      prisma.owner.findMany({ orderBy: { name: 'asc' } }),
      prisma.category.findMany({ orderBy: { order: 'asc' } }),
      prisma.typeCategory.findMany({
        orderBy: { order: 'asc' },
        include: {
          properties: { orderBy: { nameFr: 'asc' }, include: { estateCategories: { include: { category: true } } } },
          equipmentTypes: { orderBy: { nameFr: 'asc' } },
          functionalityTypes: { orderBy: { nameFr: 'asc' } },
          nearbyTypes: { orderBy: { nameFr: 'asc' } },
          legalPaperTypes: { orderBy: { nameFr: 'asc' } },
        },
      }),
    ]);

  return (
    <EstateForm
      owners={owners}
      categories={categories}
      typeCategories={typeCategories as any}
    />
  );
}
