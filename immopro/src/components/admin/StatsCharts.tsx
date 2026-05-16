'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { formatPrice } from '@/lib/utils';

const COLORS = ['#2b6955', '#d4a61a', '#4f9982', '#e8c44a', '#1a5a45', '#b88c14', '#3d8068', '#f0d060'];

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  RENTED: 'Loué',
  SOLD: 'Vendu',
  UNAVAILABLE: 'Indisponible',
};

interface Props {
  salesByPeriod: Array<{ period: string; count: number; revenue: number }>;
  estatesByCategory: Array<{ name: string; count: number }>;
  estatesByStatus: Array<{ status: string; count: number }>;
  topCities: Array<{ city: string; count: number }>;
}

export default function StatsCharts({ salesByPeriod, estatesByCategory, estatesByStatus, topCities }: Props) {
  const statusData = estatesByStatus.map((s) => ({
    name: STATUS_LABELS[s.status] || s.status,
    value: s.count,
  }));

  return (
    <div className="space-y-6">
      {/* Revenue line chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Évolution du chiffre d'affaires (12 mois)</h3>
        {salesByPeriod.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[...salesByPeriod].reverse()} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(v: number) => [formatPrice(v), 'Revenus']} />
              <Line type="monotone" dataKey="revenue" stroke="#2b6955" strokeWidth={2.5} dot={{ fill: '#2b6955', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[250px] flex items-center justify-center text-gray-400">Aucune donnée</div>
        )}
      </div>

      {/* Two-column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By category */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Biens par catégorie</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={estatesByCategory} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" fill="#2b6955" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By status */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Biens par statut</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top cities */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Top 10 villes</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={topCities} margin={{ top: 5, right: 10, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="city" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#d4a61a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
