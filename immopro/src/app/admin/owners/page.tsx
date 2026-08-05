'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, Loader2, X, Check, Phone, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AdminPagination from '@/components/admin/AdminPagination';

interface Owner {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  _count: { estates: number };
}

const emptyForm = { name: '', phone: '', whatsapp: '', email: '', address: '', notes: '' };

export default function AdminOwnersPage() {
  const { toast } = useToast();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Owner | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/owners?search=${encodeURIComponent(search)}`);
    const data = await res.json();
    setOwners(data.owners || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/owners/${editing.id}` : '/api/owners';
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    if (res.ok) { await load(); setShowForm(false); setEditing(null); setForm(emptyForm);
      toast({ title: editing ? 'Propriétaire modifié' : 'Propriétaire créé', variant: 'success' });
    } else {
      toast({ title: 'Erreur', description: 'Impossible d\'enregistrer le propriétaire.', variant: 'error' });
    }
    setSaving(false);
  };

  const handleEdit = (o: Owner) => {
    setEditing(o);
    setForm({ name: o.name, phone: o.phone, whatsapp: o.whatsapp || '', email: o.email || '', address: o.address || '', notes: o.notes || '' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce propriétaire ?')) return;
    const res = await fetch(`/api/owners/${id}`, { method: 'DELETE' });
    if (res.ok) { load(); toast({ title: 'Propriétaire supprimé', variant: 'success' }); }
    else { toast({ title: 'Erreur', description: 'Impossible de supprimer le propriétaire.', variant: 'error' }); }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Propriétaires</h1>
          <p className="text-gray-500 text-sm mt-1">{total} propriétaire(s)</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }} className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">{editing ? 'Modifier' : 'Nouveau propriétaire'}</h2>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field" placeholder="ex: Ahmed Benali" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone *</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required className="input-field" placeholder="ex: 0555 123 456" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
              <input type="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="input-field resize-none" />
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

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {owners.slice((page - 1) * pageSize, page * pageSize).map((owner) => (
            <div key={owner.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{owner.name}</h3>
                  <span className="text-xs text-gray-500">{owner._count.estates} bien(s)</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(owner)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(owner.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-gray-600">
                <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gray-400" />{owner.phone}</div>
                {owner.email && <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-400" />{owner.email}</div>}
              </div>
            </div>
          ))}
          {owners.length === 0 && <div className="col-span-3 text-center py-12 text-gray-400">Aucun propriétaire trouvé</div>}
          </div>
          <AdminPagination
            page={Math.min(page, Math.max(1, Math.ceil(owners.length / pageSize)))}
            totalPages={Math.max(1, Math.ceil(owners.length / pageSize))}
            totalItems={owners.length}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
