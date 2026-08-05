'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Trash2, CheckCircle, Clock, Loader2, MessageSquare } from 'lucide-react';
import AdminPagination from '@/components/admin/AdminPagination';

interface Demand {
  id: string;
  name: string;
  whatsapp: string;
  description: string;
  status: string;
  createdAt: string;
  client: { id: string; name: string; whatsapp: string } | null;
}

const STATUS_CONFIG = {
  NEW:         { label: 'Nouveau',    color: 'bg-orange-100 text-orange-700' },
  SEEN:        { label: 'Vu',         color: 'bg-blue-100 text-blue-700' },
  IN_PROGRESS: { label: 'En cours',   color: 'bg-purple-100 text-purple-700' },
  CLOSED:      { label: 'Clôturé',    color: 'bg-green-100 text-green-700' },
} as const;

export default function AdminDemandsPage() {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    fetch('/api/demands')
      .then((r) => r.json())
      .then((data) => { setDemands(data.demands || []); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/demands/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
  };

  const deleteDemand = async (id: string) => {
    if (!confirm('Supprimer cette demande ?')) return;
    await fetch(`/api/demands/${id}`, { method: 'DELETE' });
    setDemands((prev) => prev.filter((d) => d.id !== id));
  };

  const filtered = filter ? demands.filter((d) => d.status === filter) : demands;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Demandes spéciales</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} demande(s)</p>
        </div>
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className="input-field w-auto">
          <option value="">Tous</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">Aucune demande spéciale</div>
          )}
          {paginated.map((demand) => {
            const s = STATUS_CONFIG[demand.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.NEW;
            const whatsappNum = demand.whatsapp.replace(/\D/g, '');
            return (
              <div key={demand.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        {/* Client name + WhatsApp */}
                        <p className="font-semibold text-gray-900">{demand.name}</p>
                        <a
                          href={`https://wa.me/${whatsappNum}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-green-600 hover:underline mt-0.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {demand.whatsapp}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-xs px-2.5 py-1 rounded-full ${s.color}`}>{s.label}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(demand.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg p-3 leading-relaxed">
                      {demand.description}
                    </p>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {demand.status === 'NEW' && (
                        <button
                          onClick={() => updateStatus(demand.id, 'SEEN')}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        >
                          Marquer vu
                        </button>
                      )}
                      {demand.status !== 'IN_PROGRESS' && demand.status !== 'CLOSED' && (
                        <button
                          onClick={() => updateStatus(demand.id, 'IN_PROGRESS')}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                        >
                          En cours
                        </button>
                      )}
                      {demand.status !== 'CLOSED' && (
                        <button
                          onClick={() => updateStatus(demand.id, 'CLOSED')}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                        >
                          Clôturer
                        </button>
                      )}
                      <button
                        onClick={() => deleteDemand(demand.id)}
                        className="ml-auto p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <AdminPagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setPage}
      />
    </div>
  );
}
