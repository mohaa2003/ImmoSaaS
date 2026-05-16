'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, MessageCircle, Trash2, CheckCircle, Clock, Loader2 } from 'lucide-react';

interface Demand {
  id: string;
  description: string;
  status: string;
  createdAt: string;
  client: { name: string; whatsapp: string } | null;
}

export default function AdminDemandsPage() {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetch('/api/demands')
      .then((r) => r.json())
      .then((data) => { setDemands(data.demands || data); setLoading(false); });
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

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-gray-900">Demandes spéciales</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} demande(s)</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-auto">
          <option value="">Tous</option>
          <option value="NEW">Nouveau</option>
          <option value="SEEN">Vu</option>
          <option value="CLOSED">Clôturé</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((demand) => (
            <div key={demand.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-semibold text-gray-900">{demand.client?.name || 'Client inconnu'}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        demand.status === 'NEW' ? 'bg-orange-100 text-orange-700' :
                        demand.status === 'SEEN' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {demand.status === 'NEW' ? 'Nouveau' : demand.status === 'SEEN' ? 'Vu' : demand.status === 'IN_PROGRESS' ? 'En cours' : 'Clôturé'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(demand.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-lg p-3">
                    {demand.description}
                  </p>
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    {demand.client?.whatsapp && (
                      <a
                        href={`https://wa.me/${demand.client.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        className="flex items-center gap-1.5 text-sm text-green-600 hover:underline"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Contacter sur WhatsApp
                      </a>
                    )}
                    {demand.status === 'NEW' && (
                      <button onClick={() => updateStatus(demand.id, 'SEEN')} className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                        Marquer vu
                      </button>
                    )}
                    {demand.status !== 'CLOSED' && (
                      <button onClick={() => updateStatus(demand.id, 'CLOSED')} className="text-xs px-2.5 py-1 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors">
                        Marquer contacté
                      </button>
                    )}
                    <button onClick={() => deleteDemand(demand.id)} className="ml-auto p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">Aucune demande spéciale</div>
          )}
        </div>
      )}
    </div>
  );
}
