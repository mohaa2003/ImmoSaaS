'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';
import { formatPrice } from '@/lib/utils';

interface Props {
  monthlySales: Array<{ month: string; total: number; commission: number }>;
  totalRevenue: number;
  totalCommission: number;
  totalNet: number;
}

export default function DashboardCharts({ monthlySales, totalRevenue, totalCommission, totalNet }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Revenue chart */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Revenus des 6 derniers mois</h3>
        {monthlySales.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlySales} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatPrice(value),
                  name === 'total' ? 'Prix de vente' : 'Commission'
                ]}
              />
              <Legend formatter={(v) => v === 'total' ? 'Prix de vente' : 'Commission'} />
              <Bar dataKey="total" fill="#2b6955" radius={[4, 4, 0, 0]} />
              <Bar dataKey="commission" fill="#d4a61a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">
            Aucune donnée disponible
          </div>
        )}
      </div>

      {/* Revenue summary */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Résumé financier</h3>
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-green-50 border border-green-100">
            <p className="text-xs text-green-600 font-medium uppercase tracking-wide">Chiffre d'affaires total</p>
            <p className="text-xl font-bold text-green-900 mt-1">{formatPrice(totalRevenue)}</p>
          </div>
          <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-100">
            <p className="text-xs text-yellow-600 font-medium uppercase tracking-wide">Commissions totales</p>
            <p className="text-xl font-bold text-yellow-900 mt-1">{formatPrice(totalCommission)}</p>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-xs text-blue-600 font-medium uppercase tracking-wide">Revenu net</p>
            <p className="text-xl font-bold text-blue-900 mt-1">{formatPrice(totalNet)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
