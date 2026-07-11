'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, Trash2, Loader2, X, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Category {
  id: string;
  nameFr: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  order: number;
  _count?: { estates: number };
}

const emptyForm = { nameFr: '', nameAr: '', nameEn: '', icon: '🏠', order: 0 };

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        setCategories(Array.isArray(data) ? data : data.categories || []);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      if (editing) {
        setCategories((prev) => prev.map((c) => (c.id === editing.id ? data : c)));
      } else {
        setCategories((prev) => [...prev, data]);
      }
      setForm(emptyForm);
      setEditing(null);
      setShowForm(false);
      toast({ title: editing ? 'Catégorie modifiée' : 'Catégorie créée', variant: 'success' });
    } else {
      toast({ title: 'Erreur', description: 'Impossible d\'enregistrer la catégorie.', variant: 'error' });
    }
    setSaving(false);
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      nameFr: cat.nameFr,
      nameAr: cat.nameAr || '',
      nameEn: cat.nameEn || '',
      icon: cat.icon || '🏠',
      order: cat.order || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast({ title: 'Catégorie supprimée', variant: 'success' });
    } else {
      toast({ title: 'Erreur', description: 'Impossible de supprimer la catégorie.', variant: 'error' });
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
          <p className="text-gray-500 text-sm mt-1">Gérez les catégories de biens immobiliers</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}
          className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> Nouvelle catégorie
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">{editing ? 'Modifier' : 'Nouvelle catégorie'}</h2>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom (Français) *</label>
                <input
                  type="text"
                  value={form.nameFr}
                  onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
                  required
                  className="input-field"
                  placeholder="ex: Appartement"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom (Arabe)</label>
                <input
                  type="text"
                  value={form.nameAr}
                  onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                  className="input-field text-right"
                  dir="rtl"
                  placeholder="شقة"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom (Anglais)</label>
                <input
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  className="input-field"
                  placeholder="ex: Apartment"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icône (emoji)</label>
                <input
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="input-field"
                  placeholder="🏠"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ordre d'affichage</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                  className="input-field"
                  min="0"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                Annuler
              </button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-2 rounded-lg flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {editing ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Traductions</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Biens</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Ordre</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.icon}</span>
                      <p className="font-medium text-gray-900">{cat.nameFr}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="text-xs text-gray-500 space-y-0.5">
                      {cat.nameAr && <p dir="rtl">{cat.nameAr}</p>}
                      {cat.nameEn && <p>{cat.nameEn}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{cat._count?.estates || 0}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{cat.order}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(cat)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">Aucune catégorie</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
