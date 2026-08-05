'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Trash2, CheckCircle, Clock, Eye, XCircle, Loader2, Building2 } from 'lucide-react';
import AdminPagination from '@/components/admin/AdminPagination';

interface Order {
  id: string;
  name: string;
  whatsapp: string;
  status: string;
  createdAt: string;
  client: { id: string; name: string; whatsapp: string } | null;
  estate: { id: string; titleFr: string; city: string; images: Array<{ url: string }> } | null;
}

const STATUS = {
  NEW:        { label: 'Nouveau',   color: 'bg-orange-100 text-orange-700', icon: Clock },
  CALLED:     { label: 'Appelé',    color: 'bg-blue-100 text-blue-700',     icon: Eye },
  INTERESTED: { label: 'Intéressé', color: 'bg-purple-100 text-purple-700', icon: CheckCircle },
  CLOSED:     { label: 'Clôturé',   color: 'bg-green-100 text-green-700',   icon: CheckCircle },
  CANCELLED:  { label: 'Annulé',    color: 'bg-gray-100 text-gray-600',     icon: XCircle },
} as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => { setOrders(data.orders || []); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const deleteOrder = async (id: string) => {
    if (!confirm('Supprimer cette demande ?')) return;
    await fetch(`/api/orders/${id}`, { method: 'DELETE' });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Demandes de rappel</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} demande(s)</p>
        </div>
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className="input-field w-auto">
          <option value="">Tous les statuts</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">Aucune demande de rappel</div>
          )}
          {paginated.map((order) => {
            const s = STATUS[order.status as keyof typeof STATUS] || STATUS.NEW;
            const StatusIcon = s.icon;
            const whatsappNum = order.whatsapp.replace(/\D/g, '');
            return (
              <div key={order.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  {/* Estate image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                    {order.estate?.images?.[0] ? (
                      <img src={order.estate.images[0].url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        {/* Client name + WhatsApp */}
                        <p className="font-semibold text-gray-900">{order.name}</p>
                        <a
                          href={`https://wa.me/${whatsappNum}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-green-600 hover:underline mt-0.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {order.whatsapp}
                        </a>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full flex items-center gap-1 flex-shrink-0 ${s.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {s.label}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mt-1.5">
                      {order.estate?.titleFr || 'Bien supprimé'}
                      {order.estate?.city && ` — ${order.estate.city}`}
                    </p>

                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric', month: 'long', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {order.status === 'NEW' && (
                      <button
                        onClick={() => updateStatus(order.id, 'CALLED')}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        Appelé
                      </button>
                    )}
                    {order.status !== 'CLOSED' && (
                      <button
                        onClick={() => updateStatus(order.id, 'CLOSED')}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                      >
                        Clôturer
                      </button>
                    )}
                    <button
                      onClick={() => deleteOrder(order.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ml-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
