'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, Loader2, X, Check, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AdminPagination from '@/components/admin/AdminPagination';

interface Client {
  id: string;
  name: string;
  whatsapp: string;
  phone?: string;
  notes?: string;
  createdAt: string;
  _count: { orders: number; demands: number };
}

const emptyForm = { name: '', whatsapp: '', phone: '', notes: '' };

export default function AdminClientsPage() {
  const { toast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/clients?search=${encodeURIComponent(search)}`);
    const data = await res.json();
    setClients(data.clients || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/clients/${editing.id}` : '/api/clients';
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    if (res.ok) { await load(); setShowForm(false); setEditing(null); setForm(emptyForm);
      toast({ title: editing ? 'Client modifié' : 'Client créé', variant: 'success' });
    } else {
      toast({ title: 'Erreur', description: 'Impossible d\'enregistrer le client.', variant: 'error' });
    }
    setSaving(false);
  };

  const handleEdit = (c: Client) => {
    setEditing(c);
    setForm({ name: c.name, whatsapp: c.whatsapp, phone: c.phone || '', notes: c.notes || '' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce client ?')) return;
    const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
    if (res.ok) { load(); toast({ title: 'Client supprimé', variant: 'success' }); }
    else { toast({ title: 'Erreur', description: 'Impossible de supprimer le client.', variant: 'error' }); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="text-gray-500 text-sm mt-1">{total} client(s)</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }} className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">{editing ? 'Modifier' : 'Nouveau client'}</h2>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp *</label>
              <input type="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} required className="input-field" placeholder="ex: 0555 123 456" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {editing ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9 input-field max-w-sm" />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">WhatsApp</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Rappels</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Demandes</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {clients.slice((page - 1) * pageSize, page * pageSize).map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3">
                    <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} target="_blank" className="flex items-center gap-1.5 text-green-600 hover:underline text-sm">
                      <MessageCircle className="w-3.5 h-3.5" />{c.whatsapp}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c._count.orders}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c._count.demands}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(c)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {clients.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-gray-400">Aucun client</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      <AdminPagination
        page={Math.min(page, Math.max(1, Math.ceil(clients.length / pageSize)))}
        totalPages={Math.max(1, Math.ceil(clients.length / pageSize))}
        totalItems={clients.length}
        onPageChange={setPage}
      />
    </div>
  );
}
