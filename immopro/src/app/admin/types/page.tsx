'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, X, Check } from 'lucide-react';

type TypeSection = {
  label: string;
  endpoint: string;
  items: Array<{ id: string; nameFr: string; nameAr?: string; nameEn?: string }>;
};

const SECTIONS = [
  { label: 'Propriétés', endpoint: '/api/types/property' },
  { label: 'Équipements', endpoint: '/api/types/equipment' },
  { label: 'Fonctionnalités', endpoint: '/api/types/functionality' },
  { label: 'Installations proches', endpoint: '/api/types/nearby' },
  { label: 'Documents légaux', endpoint: '/api/types/legal' },
];

function TypeManager({ label, endpoint }: { label: string; endpoint: string }) {
  const [items, setItems] = useState<Array<{ id: string; nameFr: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [nameFr, setNameFr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(endpoint).then(r => r.json()).then(d => { setItems(d || []); setLoading(false); });
  }, [endpoint]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameFr.trim()) return;
    setSaving(true);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nameFr, nameAr: '', nameEn: '' }),
    });
    if (res.ok) {
      const item = await res.json();
      setItems(prev => [...prev, item]);
      setNameFr('');
      setShowForm(false);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet élément ?')) return;
    await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
    setItems(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">{label}</h3>
        <button onClick={() => setShowForm(!showForm)} className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="flex gap-2 mb-4">
          <input
            type="text"
            value={nameFr}
            onChange={e => setNameFr(e.target.value)}
            placeholder="Nom en français"
            className="input-field flex-1 text-sm"
            autoFocus
          />
          <button type="submit" disabled={saving} className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => setShowForm(false)} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-gray-400" /></div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group">
              <span>{item.nameFr}</span>
              <button onClick={() => handleDelete(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          {items.length === 0 && <p className="text-sm text-gray-400">Aucun élément</p>}
        </div>
      )}
    </div>
  );
}

export default function AdminTypesPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Types & Attributs</h1>
        <p className="text-gray-500 text-sm mt-1">Gérez les options disponibles dans le formulaire de création de biens</p>
      </div>
      <div className="space-y-4">
        {SECTIONS.map(s => (
          <TypeManager key={s.endpoint} label={s.label} endpoint={s.endpoint} />
        ))}
      </div>
    </div>
  );
}
