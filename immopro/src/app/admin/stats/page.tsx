import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import StatsCharts from '@/components/admin/StatsCharts';

export const dynamic = 'force-dynamic';

async function getStats(agencyId: string) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const [
    weekSales,
    monthSales,
    yearSales,
    allSales,
    salesByPeriod,
    estatesByCategory,
    estatesByStatus,
    estatesByTransaction,
    topCities,
  ] = await Promise.all([
    prisma.sale.aggregate({ _sum: { salePrice: true, commission: true }, _count: true, where: { createdAt: { gte: startOfWeek }, agencyId } }),
    prisma.sale.aggregate({ _sum: { salePrice: true, commission: true }, _count: true, where: { createdAt: { gte: startOfMonth }, agencyId } }),
    prisma.sale.aggregate({ _sum: { salePrice: true, commission: true }, _count: true, where: { createdAt: { gte: startOfYear }, agencyId } }),
    prisma.sale.aggregate({ _sum: { salePrice: true, commission: true, netRevenue: true }, _count: true, where: { agencyId } }),
    prisma.$queryRaw<Array<{ period: string; count: number; revenue: number }>>`
      SELECT 
        TO_CHAR("createdAt", 'Mon YYYY') as period,
        COUNT(*)::int as count,
        SUM("salePrice")::float as revenue
      FROM "sales"
      WHERE "agencyId" = ${agencyId}
      GROUP BY TO_CHAR("createdAt", 'Mon YYYY'), DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt") DESC
      LIMIT 12
    `,
    prisma.category.findMany({
      where: { agencyId },
      include: { _count: { select: { estates: true } } },
      orderBy: { order: 'asc' },
    }),
    prisma.estate.groupBy({ by: ['status'], _count: true, where: { agencyId } }),
    prisma.estate.groupBy({ by: ['transaction'], _count: true, where: { agencyId } }),
    prisma.$queryRaw<Array<{ city: string; count: number }>>`
      SELECT city, COUNT(*)::int as count
      FROM "estates"
      WHERE "agencyId" = ${agencyId}
      GROUP BY city
      ORDER BY count DESC
      LIMIT 10
    `,
  ]);

  return {
    weekSales, monthSales, yearSales, allSales,
    salesByPeriod, estatesByCategory, estatesByStatus,
    estatesByTransaction, topCities,
  };
}

export default async function AdminStatsPage() {
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId as string | undefined;
  const stats = await getStats(agencyId || 'none');

  const periods = [
    { label: 'Cette semaine', data: stats.weekSales },
    { label: 'Ce mois', data: stats.monthSales },
    { label: 'Cette année', data: stats.yearSales },
    { label: 'Tout temps', data: stats.allSales },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-playfair font-bold text-gray-900">Statistiques</h1>
        <p className="text-gray-500 text-sm mt-1">Tableau de bord analytique complet</p>
      </div>

      {/* Period cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {periods.map((p) => (
          <div key={p.label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{p.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatPrice(Number(p.data._sum?.salePrice || 0))}
            </p>
            <p className="text-xs text-gray-400 mt-1">{p.data._count} transaction(s)</p>
            <p className="text-xs text-yellow-600 mt-0.5">
              Commission: {formatPrice(Number(p.data._sum?.commission || 0))}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <StatsCharts
        salesByPeriod={stats.salesByPeriod.map((s) => ({
          period: s.period,
          count: Number(s.count),
          revenue: Number(s.revenue),
        }))}
        estatesByCategory={stats.estatesByCategory.map((c) => ({
          name: c.nameFr,
          count: c._count.estates,
        }))}
        estatesByStatus={stats.estatesByStatus.map((s) => ({
          status: s.status,
          count: s._count,
        }))}
        topCities={stats.topCities.map((c) => ({ city: c.city, count: Number(c.count) }))}
      />
    </div>
  );
}
