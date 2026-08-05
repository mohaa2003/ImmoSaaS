import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import DashboardCharts from '@/components/admin/DashboardCharts';
import { Building2, Users, UserCheck, TrendingUp, ShoppingCart, MessageSquare } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function safeCount(fn: () => Promise<number>): Promise<number> {
  try { return await fn(); } catch { return 0; }
}

async function getDashboardData(agencyId: string) {
  // Run in small sequential batches to avoid exhausting the connection pool
  const [totalEstates, availableEstates] = await Promise.all([
    safeCount(() => prisma.estate.count({ where: { agencyId } })),
    safeCount(() => prisma.estate.count({ where: { status: 'AVAILABLE', agencyId } })),
  ]);

  const [totalOwners, totalClients] = await Promise.all([
    safeCount(() => prisma.owner.count({ where: { agencyId } })),
    safeCount(() => prisma.client.count({ where: { agencyId } })),
  ]);

  const [totalOrders, pendingOrders, totalDemands] = await Promise.all([
    safeCount(() => prisma.order.count({ where: { agencyId } })),
    safeCount(() => prisma.order.count({ where: { status: 'NEW', agencyId } })),
    safeCount(() => prisma.demand.count({ where: { agencyId } })),
  ]);

  // Sales aggregate separately — heavy query
  let salesStats = { _sum: { salePrice: null, commission: null, netRevenue: null }, _count: 0 };
  try {
    salesStats = await prisma.sale.aggregate({
      where: { agencyId },
      _sum: { salePrice: true, commission: true, netRevenue: true },
      _count: true,
    }) as typeof salesStats;
  } catch {}

  // Recent activity — two separate queries
  let recentOrders: any[] = [];
  try {
    recentOrders = await prisma.order.findMany({
      where: { agencyId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { estate: { include: { images: { take: 1 } } }, client: true },
    });
  } catch {}

  let recentDemands: any[] = [];
  try {
    recentDemands = await prisma.demand.findMany({
      where: { agencyId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { client: true },
    });
  } catch {}

  // Monthly sales chart — optional, skip on timeout
  let monthlySales: Array<{ month: string; total: number; commission: number }> = [];
  try {
    const raw = await prisma.$queryRaw<Array<{ month: string; total: number; commission: number }>>`
      SELECT 
        TO_CHAR("createdAt", 'Mon') as month,
        SUM("salePrice")::float as total,
        SUM(commission)::float as commission
      FROM "sales"
      WHERE "agencyId" = ${agencyId} AND "createdAt" >= NOW() - INTERVAL '6 months'
      GROUP BY TO_CHAR("createdAt", 'Mon'), DATE_TRUNC('month', "createdAt")
      ORDER BY DATE_TRUNC('month', "createdAt")
    `;
    monthlySales = raw;
  } catch {}

  return {
    totalEstates, availableEstates, totalOwners, totalClients,
    totalOrders, pendingOrders, totalDemands,
    salesStats, recentOrders, recentDemands, monthlySales,
  };
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const agencyId = (session?.user as any)?.agencyId as string | undefined;
  const data = await getDashboardData(agencyId || 'none');

  const statCards = [
    { title: 'Biens immobiliers', value: data.totalEstates, sub: `${data.availableEstates} disponibles`, icon: Building2, color: 'bg-green-100 text-green-700' },
    { title: 'Propriétaires', value: data.totalOwners, sub: 'Contacts enregistrés', icon: UserCheck, color: 'bg-blue-100 text-blue-700' },
    { title: 'Clients', value: data.totalClients, sub: 'Base de données', icon: Users, color: 'bg-purple-100 text-purple-700' },
    { title: 'Demandes de rappel', value: data.totalOrders, sub: `${data.pendingOrders} nouveaux`, icon: ShoppingCart, color: 'bg-orange-100 text-orange-700' },
    { title: 'Demandes spéciales', value: data.totalDemands, sub: 'Total reçues', icon: MessageSquare, color: 'bg-pink-100 text-pink-700' },
    { title: "Chiffre d'affaires", value: formatPrice(Number(data.salesStats._sum?.salePrice || 0)), sub: `${data.salesStats._count} ventes/locations`, icon: TrendingUp, color: 'bg-yellow-100 text-yellow-700' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500 mt-1">Bienvenue, {session?.user?.name}.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div key={card.title} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <DashboardCharts
        monthlySales={data.monthlySales.map((s) => ({ month: s.month, total: Number(s.total) || 0, commission: Number(s.commission) || 0 }))}
        totalRevenue={Number(data.salesStats._sum?.salePrice || 0)}
        totalCommission={Number(data.salesStats._sum?.commission || 0)}
        totalNet={Number(data.salesStats._sum?.netRevenue || 0)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-green-600" /> Dernières demandes de rappel
          </h3>
          <div className="space-y-3">
            {data.recentOrders.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Aucune demande</p>}
            {data.recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{order.client?.name || 'Client inconnu'}</p>
                  <p className="text-xs text-gray-500 truncate">{order.estate?.titleFr || 'Bien supprimé'}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${order.status === 'NEW' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                  {order.status === 'NEW' ? 'Nouveau' : 'Traité'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-purple-600" /> Dernières demandes spéciales
          </h3>
          <div className="space-y-3">
            {data.recentDemands.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Aucune demande</p>}
            {data.recentDemands.map((demand: any) => (
              <div key={demand.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{demand.client?.name || 'Client inconnu'}</p>
                  <p className="text-xs text-gray-500 line-clamp-2">{demand.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${demand.status === 'NEW' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                  {demand.status === 'NEW' ? 'Nouveau' : 'Vu'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
