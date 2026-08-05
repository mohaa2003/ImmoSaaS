'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, X, Check, Shield, ShieldCheck, Pencil } from 'lucide-react';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const emptyForm = { name: '', email: '', password: '', role: 'ADMIN' };

export default function AdminAdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Admin | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admins').then((r) => r.json()).then((data) => {
      setAdmins(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setShowForm(false);
    setEditing(null);
    setError('');
  };

  const startCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const startEdit = (admin: Admin) => {
    setError('');
    setShowForm(true);
    setEditing(admin);
    setForm({ name: admin.name, email: admin.email, role: admin.role, password: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const url = editing ? `/api/admins/${editing.id}` : '/api/admins';
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      if (editing) {
        setAdmins((prev) => prev.map((a) => (a.id === editing.id ? data : a)));
      } else {
        setAdmins((prev) => [data, ...prev]);
      }
      resetForm();
    } else {
      const data = await res.json();
      setError(data.error || 'Erreur');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet administrateur ?')) return;
    await fetch(`/api/admins/${id}`, { method: 'DELETE' });
    setAdmins((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-gray-900">Administrateurs</h1>
          <p className="text-gray-500 text-sm mt-1">Gérez les accès au panneau d'administration</p>
        </div>
        <button onClick={startCreate} className="btn-primary flex items-center gap-2 px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Ajouter un admin
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">{editing ? 'Modifier l\'administrateur' : 'Nouvel administrateur'}</h2>
            <button onClick={resetForm}><X className="w-4 h-4 text-gray-400" /></button>
          </div>
          {error && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} className="input-field" placeholder={editing ? 'Laisser vide pour ne pas changer' : 'Min. 8 caractères'} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field" disabled={editing?.role === 'SUPER_ADMIN'}>
                <option value="ADMIN">Administrateur</option>
                <option value="SUPER_ADMIN">Super Administrateur</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end gap-3">
              <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">Annuler</button>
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
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Administrateur</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Rôle</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Créé le</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{admin.name}</p>
                    <p className="text-xs text-gray-500">{admin.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
                      admin.role === 'SUPER_ADMIN'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {admin.role === 'SUPER_ADMIN' ? <ShieldCheck className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                      {admin.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(admin.createdAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEdit(admin)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      {admin.role !== 'SUPER_ADMIN' && (
                        <button onClick={() => handleDelete(admin.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {admins.length === 0 && <tr><td colSpan={4} className="text-center py-10 text-gray-400">Aucun administrateur</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
