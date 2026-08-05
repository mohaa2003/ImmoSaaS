import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import EstateForm from '@/components/admin/EstateForm';

export default async function NewEstatePage() {
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId as string | undefined;

  const [owners, categories, typeCategories] =
    await Promise.all([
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

  return (
    <EstateForm
      owners={owners}
      categories={categories}
      typeCategories={typeCategories as any}
    />
  );
}
