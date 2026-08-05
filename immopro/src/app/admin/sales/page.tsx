'use client';

import { useState, useEffect } from 'react';
import { Plus, X, Check, Loader2, TrendingUp, DollarSign, Percent } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import AdminPagination from '@/components/admin/AdminPagination';

interface Sale {
  id: string;
  salePrice: number;
  commission: number;
  netRevenue: number;
  commissionType: string;
  commissionRate?: number;
  createdAt: string;
  estate: { titleFr: string; city: string; transaction: string } | null;
  client: { name: string } | null;
}

interface Estate {
  id: string;
  titleFr: string;
  price: number | null;
  city: string;
}

interface Client {
  id: string;
  name: string;
}

export default function AdminSalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [estates, setEstates] = useState<Estate[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [form, setForm] = useState({
    estateId: '',
    clientId: '',
    salePrice: '',
    commissionType: 'FIXED' as 'FIXED' | 'PERCENTAGE',
    commissionRate: '5',
    commission: '',
    notes: '',
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/sales').then((r) => r.json()),
      fetch('/api/estates?limit=100').then((r) => r.json()),
      fetch('/api/clients?limit=100').then((r) => r.json()),
    ]).then(([s, e, c]) => {
      setSales(s.sales || s);
      setEstates(e.estates || []);
      setClients(c.clients || []);
      setLoading(false);
    });
  }, []);

  // Auto-fill sale price from estate
  const handleEstateChange = (id: string) => {
    const estate = estates.find((e) => e.id === id);
    setForm((f) => ({ ...f, estateId: id, salePrice: estate?.price ? String(estate.price) : f.salePrice }));
  };

  // Calculate commission when rate or price changes
  const calculatedCommission =
    form.commissionType === 'PERCENTAGE' && form.salePrice && form.commissionRate
      ? ((parseFloat(form.salePrice) * parseFloat(form.commissionRate)) / 100).toFixed(0)
      : form.commission;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      salePrice: parseFloat(form.salePrice),
      commission: parseFloat(calculatedCommission || '0'),
      commissionRate: form.commissionType === 'PERCENTAGE' ? parseFloat(form.commissionRate) : undefined,
    };
    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setSales((prev) => [data, ...prev]);
      setShowForm(false);
      setForm({ estateId: '', clientId: '', salePrice: '', commissionType: 'FIXED', commissionRate: '5', commission: '', notes: '' });
    }
    setSaving(false);
  };

  const totalRevenue = sales.reduce((s, sale) => s + sale.salePrice, 0);
  const totalCommission = sales.reduce((s, sale) => s + sale.commission, 0);
  const totalNet = sales.reduce((s, sale) => s + sale.netRevenue, 0);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-gray-900">Ventes & Locations</h1>
          <p className="text-gray-500 text-sm mt-1">{sales.length} transaction(s)</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Enregistrer une vente
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Chiffre d'affaires", value: formatPrice(totalRevenue), icon: TrendingUp, color: 'text-green-600 bg-green-100' },
          { label: 'Commissions', value: formatPrice(totalCommission), icon: Percent, color: 'text-yellow-600 bg-yellow-100' },
          { label: 'Revenu net', value: formatPrice(totalNet), icon: DollarSign, color: 'text-blue-600 bg-blue-100' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-xl ${c.color}`}><c.icon className="w-5 h-5" /></div>
            <div>
              <p className="text-xs text-gray-500">{c.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Nouvelle transaction</h2>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bien *</label>
              <select value={form.estateId} onChange={(e) => handleEstateChange(e.target.value)} required className="input-field">
                <option value="">Sélectionner un bien...</option>
                {estates.map((e) => <option key={e.id} value={e.id}>{e.titleFr} — {e.city}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
              <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} className="input-field">
                <option value="">Sélectionner un client...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prix de vente (DZD) *</label>
              <input
                type="number"
                value={form.salePrice}
                onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                required
                min="0"
                className="input-field"
              />
            </div>

            {/* Commission */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type de commission</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, commissionType: 'FIXED' })}
                  className={`flex-1 py-2 rounded-lg text-sm border transition-colors ${
                    form.commissionType === 'FIXED'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                  }`}
                >
                  Montant fixe
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, commissionType: 'PERCENTAGE' })}
                  className={`flex-1 py-2 rounded-lg text-sm border transition-colors ${
                    form.commissionType === 'PERCENTAGE'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                  }`}
                >
                  Pourcentage %
                </button>
              </div>
            </div>

            {form.commissionType === 'PERCENTAGE' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Taux (%)</label>
                <input
                  type="number"
                  value={form.commissionRate}
                  onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                  min="0"
                  max="100"
                  step="0.1"
                  className="input-field"
                />
                {calculatedCommission && (
                  <p className="text-xs text-green-600 mt-1">
                    = {formatPrice(parseFloat(calculatedCommission))}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commission (DZD)</label>
                <input
                  type="number"
                  value={form.commission}
                  onChange={(e) => setForm({ ...form, commission: e.target.value })}
                  min="0"
                  className="input-field"
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="input-field resize-none" />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sales list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Bien</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Client</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Prix de vente</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Commission</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Net</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sales.slice((page - 1) * pageSize, page * pageSize).map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{sale.estate?.titleFr || 'Bien supprimé'}</p>
                      <p className="text-xs text-gray-500">{sale.estate?.city} · {sale.estate?.transaction === 'RENT' ? 'Location' : 'Vente'}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{sale.client?.name || '—'}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatPrice(sale.salePrice)}</td>
                    <td className="px-4 py-3 text-sm text-yellow-700">
                      {formatPrice(sale.commission)}
                      {sale.commissionRate && <span className="text-xs text-gray-400 ml-1">({sale.commissionRate}%)</span>}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-green-700">{formatPrice(sale.netRevenue)}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(sale.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
                {sales.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400">Aucune transaction</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <AdminPagination
        page={Math.min(page, Math.max(1, Math.ceil(sales.length / pageSize)))}
        totalPages={Math.max(1, Math.ceil(sales.length / pageSize))}
        totalItems={sales.length}
        onPageChange={setPage}
      />
    </div>
  );
}
