'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Trash2, Loader2, X, Check, ChevronDown, ChevronRight, Pencil, ArrowUp, ArrowDown, ArrowRightLeft } from 'lucide-react';

interface TypeItem {
  id: string;
  nameFr: string;
  nameAr?: string;
  nameEn?: string;
  valueType?: string;
  unit?: string;
  subCategoryId?: string | null;
  subCategory?: { id: string; nameFr: string } | null;
  estateCategories?: Array<{ id: string; categoryId: string; category: { id: string; nameFr: string } }>;
}

interface TypeSubCategory {
  id: string;
  nameFr: string;
  nameAr?: string;
  nameEn?: string;
  order: number;
  categoryId: string;
  properties?: TypeItem[];
  equipmentTypes?: TypeItem[];
  functionalityTypes?: TypeItem[];
  nearbyTypes?: TypeItem[];
  legalPaperTypes?: TypeItem[];
}

interface TypeCategory {
  id: string;
  nameFr: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  isSystem: boolean;
  order: number;
  properties?: TypeItem[];
  equipmentTypes?: TypeItem[];
  functionalityTypes?: TypeItem[];
  nearbyTypes?: TypeItem[];
  legalPaperTypes?: TypeItem[];
  subCategories?: TypeSubCategory[];
}

interface EstateCategory {
  id: string;
  nameFr: string;
  slug: string;
}

const SECTION_KEY_MAP: Record<string, string> = {
  'propriete-de-bien': 'properties',
  'equipements': 'equipmentTypes',
  'fonctionnalites': 'functionalityTypes',
  'installations-proches': 'nearbyTypes',
  'documents-legaux': 'legalPaperTypes',
};

const ENDPOINT_MAP: Record<string, string> = {
  properties: '/api/types/property',
  equipmentTypes: '/api/types/equipment',
  functionalityTypes: '/api/types/functionality',
  nearbyTypes: '/api/types/nearby',
  legalPaperTypes: '/api/types/legal',
};

function getItemsForCategory(cat: TypeCategory): TypeItem[] {
  const key = SECTION_KEY_MAP[cat.slug]
  if (key && (cat as any)[key]) return (cat as any)[key] as TypeItem[]
  const all = [
    ...(cat.properties || []),
    ...(cat.equipmentTypes || []),
    ...(cat.functionalityTypes || []),
    ...(cat.nearbyTypes || []),
    ...(cat.legalPaperTypes || []),
  ]
  return all.sort((a, b) => a.nameFr.localeCompare(b.nameFr))
}

function getEndpointForCategory(cat: TypeCategory): string {
  const key = SECTION_KEY_MAP[cat.slug]
  if (key && ENDPOINT_MAP[key]) return ENDPOINT_MAP[key]
  if (cat.properties?.length) return ENDPOINT_MAP.properties
  if (cat.equipmentTypes?.length) return ENDPOINT_MAP.equipmentTypes
  if (cat.functionalityTypes?.length) return ENDPOINT_MAP.functionalityTypes
  if (cat.nearbyTypes?.length) return ENDPOINT_MAP.nearbyTypes
  if (cat.legalPaperTypes?.length) return ENDPOINT_MAP.legalPaperTypes
  return ENDPOINT_MAP.equipmentTypes
}

function getItemEndpoint(cat: TypeCategory, itemId: string): string {
  if (cat.properties?.some(p => p.id === itemId)) return ENDPOINT_MAP.properties
  if (cat.equipmentTypes?.some(e => e.id === itemId)) return ENDPOINT_MAP.equipmentTypes
  if (cat.functionalityTypes?.some(f => f.id === itemId)) return ENDPOINT_MAP.functionalityTypes
  if (cat.nearbyTypes?.some(n => n.id === itemId)) return ENDPOINT_MAP.nearbyTypes
  if (cat.legalPaperTypes?.some(l => l.id === itemId)) return ENDPOINT_MAP.legalPaperTypes
  for (const sc of cat.subCategories || []) {
    if (sc.properties?.some(p => p.id === itemId)) return ENDPOINT_MAP.properties
    if (sc.equipmentTypes?.some(e => e.id === itemId)) return ENDPOINT_MAP.equipmentTypes
    if (sc.functionalityTypes?.some(f => f.id === itemId)) return ENDPOINT_MAP.functionalityTypes
    if (sc.nearbyTypes?.some(n => n.id === itemId)) return ENDPOINT_MAP.nearbyTypes
    if (sc.legalPaperTypes?.some(l => l.id === itemId)) return ENDPOINT_MAP.legalPaperTypes
  }
  return getEndpointForCategory(cat)
}

export default function AdminTypesPage() {
  const [categories, setCategories] = useState<TypeCategory[]>([])
  const [estateCategories, setEstateCategories] = useState<EstateCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [savingCat, setSavingCat] = useState(false)

  const fetchCategories = useCallback(async () => {
    const [res, ecRes] = await Promise.all([
      fetch('/api/types/categories'),
      fetch('/api/categories'),
    ])
    if (res.ok) setCategories(await res.json())
    if (ecRes.ok) {
      const ecData = await ecRes.json()
      setEstateCategories(Array.isArray(ecData) ? ecData : [])
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatName.trim()) return
    setSavingCat(true)
    const res = await fetch('/api/types/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nameFr: newCatName, nameAr: '', nameEn: '' }),
    })
    if (res.ok) {
      setNewCatName('')
      setShowAddCategory(false)
      fetchCategories()
    }
    setSavingCat(false)
  }

  const handleDeleteCategory = async (cat: TypeCategory) => {
    if (cat.isSystem) return
    if (!confirm(`Supprimer la catégorie "${cat.nameFr}" ? Les attributs seront déplacés vers "Autre". Cette action est irréversible.`)) return
    await fetch(`/api/types/categories/${cat.id}`, { method: 'DELETE' })
    fetchCategories()
  }

  const handleReorderCategory = async (catId: string, direction: 'up' | 'down') => {
    const idx = categories.findIndex(c => c.id === catId)
    if (idx < 0) return
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= categories.length) return
    const a = categories[idx]
    const b = categories[swapIdx]
    await Promise.all([
      fetch(`/api/types/categories/${a.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: b.order }),
      }),
      fetch(`/api/types/categories/${b.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: a.order }),
      }),
    ])
    fetchCategories()
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Types & Attributs</h1>
          <p className="text-gray-500 text-sm mt-1">Gérez les catégories et les attributs disponibles dans les formulaires</p>
        </div>
        <button
          onClick={() => setShowAddCategory(!showAddCategory)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Ajouter une catégorie
        </button>
      </div>

      {showAddCategory && (
        <form onSubmit={handleAddCategory} className="flex gap-2 mb-4 bg-white rounded-xl border border-gray-100 p-4">
          <input
            type="text"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            placeholder="Nom de la catégorie (FR)"
            className="input-field flex-1 text-sm"
            autoFocus
          />
          <button type="submit" disabled={savingCat} className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
            {savingCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          </button>
          <button type="button" onClick={() => setShowAddCategory(false)} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-4">
          {categories.map(cat => (
            <CategorySection
              key={cat.id}
              category={cat}
              categories={categories}
              estateCategories={estateCategories}
              onRefresh={fetchCategories}
              onDeleteCategory={handleDeleteCategory}
              onReorder={handleReorderCategory}
            />
          ))}
          {categories.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-8">Aucune catégorie</p>
          )}
        </div>
      )}
    </div>
  )
}

function CategorySection({
  category,
  categories,
  estateCategories,
  onRefresh,
  onDeleteCategory,
  onReorder,
}: {
  category: TypeCategory;
  categories: TypeCategory[];
  estateCategories: EstateCategory[];
  onRefresh: () => void;
  onDeleteCategory: (cat: TypeCategory) => void;
  onReorder: (catId: string, direction: 'up' | 'down') => void;
}) {
  const [expanded, setExpanded] = useState(false)
  const [items, setItems] = useState<TypeItem[]>(getItemsForCategory(category))
  const [subCategories, setSubCategories] = useState<TypeSubCategory[]>(category.subCategories || [])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)
  const [movingId, setMovingId] = useState<string | null>(null)
  const [newValueType, setNewValueType] = useState('text')
  const [newUnit, setNewUnit] = useState('')
  const [newCategoryIds, setNewCategoryIds] = useState<string[]>([])
  const [newSubCategoryId, setNewSubCategoryId] = useState<string>('')
  const [addError, setAddError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editValueType, setEditValueType] = useState('text')
  const [editUnit, setEditUnit] = useState('')
  const [editSubCategoryId, setEditSubCategoryId] = useState<string>('')
  const [editSaving, setEditSaving] = useState(false)
  const [showAddSubCat, setShowAddSubCat] = useState(false)
  const [newSubCatName, setNewSubCatName] = useState('')
  const [savingSubCat, setSavingSubCat] = useState(false)
  const [editingSubCatId, setEditingSubCatId] = useState<string | null>(null)
  const [editSubCatName, setEditSubCatName] = useState('')
  const [moveCategoryId, setMoveCategoryId] = useState<string | null>(null)

  const isPropertyCategory = category.slug === 'propriete-de-bien'
  const endpoint = getEndpointForCategory(category)

  useEffect(() => {
    setItems(getItemsForCategory(category))
    setSubCategories(category.subCategories || [])
  }, [category])

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSaving(true)
    setAddError('')
    const body: Record<string, unknown> = { nameFr: newName, nameAr: '', nameEn: '', categoryId: category.id }
    if (newSubCategoryId) body.subCategoryId = newSubCategoryId
    if (isPropertyCategory) {
      body.valueType = newValueType
      body.unit = newUnit || null
      if (newCategoryIds.length > 0) {
        body.categoryIds = newCategoryIds
      }
    }
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      const item = await res.json()
      setItems(prev => [...prev, item])
      setNewName('')
      setNewValueType('text')
      setNewUnit('')
      setNewCategoryIds([])
      setNewSubCategoryId('')
      setShowAddForm(false)
    } else {
      let msg = 'Erreur lors de la création'
      try { const data = await res.json(); msg = data.error || msg } catch {}
      setAddError(msg)
    }
    setSaving(false)
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Supprimer cet attribut ? Cette action est irréversible.')) return
    const itemEndpoint = getItemEndpoint(category, itemId)
    const res = await fetch(`${itemEndpoint}/${itemId}`, { method: 'DELETE' })
    if (res.ok) {
      setItems(prev => prev.filter(i => i.id !== itemId))
    } else {
      let msg = 'Erreur lors de la suppression'
      try { const data = await res.json(); msg = data.error || msg } catch {}
      alert(msg)
    }
  }

  const handleToggleCategory = async (itemId: string, estateCatId: string) => {
    const item = items.find(i => i.id === itemId)
    if (!item) return
    const currentCatIds = (item.estateCategories || []).map(ec => ec.categoryId)
    const newCatIds = currentCatIds.includes(estateCatId)
      ? currentCatIds.filter(id => id !== estateCatId)
      : [...currentCatIds, estateCatId]

    const itemEndpoint = getItemEndpoint(category, itemId)
    const res = await fetch(`${itemEndpoint}/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryIds: newCatIds }),
    })
    if (res.ok) {
      const updated = await res.json()
      setItems(prev => prev.map(i => i.id === itemId ? updated : i))
    }
  }

  const startEdit = (item: TypeItem) => {
    setEditingId(item.id)
    setEditName(item.nameFr)
    setEditValueType(item.valueType || 'text')
    setEditUnit((item as any).unit || '')
    setEditSubCategoryId(item.subCategoryId || '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditName('')
    setEditValueType('text')
    setEditUnit('')
    setEditSubCategoryId('')
  }

  const handleSaveEdit = async (item: TypeItem) => {
    if (!editName.trim()) return
    setEditSaving(true)
    const body: Record<string, unknown> = { nameFr: editName }
    if (isPropertyCategory) {
      body.valueType = editValueType
      body.unit = editUnit || null
    }
    body.subCategoryId = editSubCategoryId || null
    const itemEndpoint = getItemEndpoint(category, item.id)
    const res = await fetch(`${itemEndpoint}/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      const updated = await res.json()
      setItems(prev => prev.map(i => i.id === item.id ? updated : i))
    }
    setEditSaving(false)
    cancelEdit()
  }

  const handleAddSubCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubCatName.trim()) return
    setSavingSubCat(true)
    const res = await fetch('/api/types/subcategories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nameFr: newSubCatName, nameAr: '', nameEn: '', categoryId: category.id }),
    })
    if (res.ok) {
      const subCat = await res.json()
      setSubCategories(prev => [...prev, subCat])
      setNewSubCatName('')
      setShowAddSubCat(false)
    }
    setSavingSubCat(false)
  }

  const handleDeleteSubCategory = async (subCatId: string) => {
    if (!confirm('Supprimer cette sous-catégorie ? Les attributs seront déplacés vers le niveau supérieur.')) return
    await fetch(`/api/types/subcategories/${subCatId}`, { method: 'DELETE' })
    setSubCategories(prev => prev.filter(sc => sc.id !== subCatId))
    setItems(prev => prev.map(i => i.subCategoryId === subCatId ? { ...i, subCategoryId: null, subCategory: null } : i))
  }

  const handleMoveItemToSubCategory = async (itemId: string, targetSubCatId: string) => {
    const itemEndpoint = getItemEndpoint(category, itemId)
    const res = await fetch(`${itemEndpoint}/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subCategoryId: targetSubCatId || null }),
    })
    if (res.ok) {
      const updated = await res.json()
      setItems(prev => prev.map(i => i.id === itemId ? updated : i))
    } else {
      let msg = 'Erreur lors du déplacement'
      try { const data = await res.json(); msg = data.error || msg } catch {}
      alert(msg)
    }
    setMovingId(null)
  }

  const handleMoveItemToCategory = async (itemId: string, targetCategoryId: string) => {
    const itemEndpoint = getItemEndpoint(category, itemId)
    const res = await fetch(`${itemEndpoint}/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryId: targetCategoryId, subCategoryId: null }),
    })
    if (!res.ok) {
      let msg = 'Erreur lors du déplacement'
      try { const data = await res.json(); msg = data.error || msg } catch {}
      alert(msg)
      return
    }
    setMoveCategoryId(null)
    onRefresh()
  }

  const handleReorderSubCategory = async (subCatId: string, direction: 'up' | 'down') => {
    const idx = subCategories.findIndex(sc => sc.id === subCatId)
    if (idx < 0) return
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= subCategories.length) return
    const a = subCategories[idx]
    const b = subCategories[swapIdx]
    await Promise.all([
      fetch(`/api/types/subcategories/${a.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: b.order }),
      }),
      fetch(`/api/types/subcategories/${b.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: a.order }),
      }),
    ])
    onRefresh()
  }

  const handleRenameSubCategory = async (subCatId: string) => {
    if (!editSubCatName.trim()) return
    const res = await fetch(`/api/types/subcategories/${subCatId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nameFr: editSubCatName }),
    })
    if (res.ok) {
      setSubCategories(prev => prev.map(sc => sc.id === subCatId ? { ...sc, nameFr: editSubCatName } : sc))
    }
    setEditingSubCatId(null)
    setEditSubCatName('')
  }

  const validSubCatIds = new Set(subCategories.map(sc => sc.id))
  const sortedItems = useMemo(() => [...items].sort((a, b) => a.nameFr.localeCompare(b.nameFr)), [items])
  const ungroupedItems = sortedItems.filter(i => !i.subCategoryId || !validSubCatIds.has(i.subCategoryId))
  const groupedSubCategories = subCategories.map(sc => ({
    ...sc,
    items: sortedItems.filter(i => i.subCategoryId === sc.id),
  }))

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          {expanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
          <h3 className="font-semibold text-gray-900">{category.nameFr}</h3>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{items.length}</span>
          {category.isSystem && (
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Système</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onReorder(category.id, 'up') }}
            disabled={categories[0]?.id === category.id}
            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Monter"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onReorder(category.id, 'down') }}
            disabled={categories[categories.length - 1]?.id === category.id}
            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Descendre"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          {!category.isSystem && (
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteCategory(category) }}
              className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => { setShowAddForm(!showAddForm); setAddError('') }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter un attribut
            </button>
            <button
              onClick={() => setShowAddSubCat(!showAddSubCat)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Sous-catégorie
            </button>
          </div>

          {showAddSubCat && (
            <form onSubmit={handleAddSubCategory} className="flex gap-2 mb-3 bg-purple-50 rounded-lg p-3">
              <input
                type="text"
                value={newSubCatName}
                onChange={e => setNewSubCatName(e.target.value)}
                placeholder="Nom de la sous-catégorie (FR)"
                className="input-field flex-1 text-sm"
                autoFocus
              />
              <button type="submit" disabled={savingSubCat} className="p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">
                {savingSubCat ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              </button>
              <button type="button" onClick={() => setShowAddSubCat(false)} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
                <X className="w-4 h-4" />
              </button>
            </form>
          )}

          {showAddForm && (
            <div className="mb-3">
              {addError && (
                <div className="mb-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">{addError}</div>
              )}
              <form onSubmit={handleAddItem} className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Nom en français"
                  className="input-field flex-1 text-sm"
                  autoFocus
                />
                {subCategories.length > 0 && (
                  <select
                    value={newSubCategoryId}
                    onChange={e => setNewSubCategoryId(e.target.value)}
                    className="input-field w-40 text-sm"
                  >
                    <option value="">Sans sous-catégorie</option>
                    {subCategories.map(sc => (
                      <option key={sc.id} value={sc.id}>{sc.nameFr}</option>
                    ))}
                  </select>
                )}
                {isPropertyCategory && (
                  <>
                    <select
                      value={newValueType}
                      onChange={e => setNewValueType(e.target.value)}
                      className="input-field w-32 text-sm"
                    >
                      <option value="text">Texte</option>
                      <option value="number">Nombre</option>
                      <option value="date">Année</option>
                    </select>
                    {newValueType === 'number' && (
                      <select
                        value={newUnit}
                        onChange={e => setNewUnit(e.target.value)}
                        className="input-field w-28 text-sm"
                      >
                        <option value="">Sans unité</option>
                        <option value="m">m</option>
                        <option value="m²">m²</option>
                      </select>
                    )}
                  </>
                )}
                <button type="submit" disabled={saving} className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                </button>
                <button type="button" onClick={() => { setShowAddForm(false); setAddError('') }} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
                  <X className="w-4 h-4" />
                </button>
              </form>
              {isPropertyCategory && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {estateCategories.map(ec => {
                    const checked = newCategoryIds.includes(ec.id)
                    return (
                      <label
                        key={ec.id}
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-green-50 border-green-300 text-green-700'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setNewCategoryIds(prev => prev.includes(ec.id) ? prev.filter(id => id !== ec.id) : [...prev, ec.id])
                          }}
                          className="sr-only"
                        />
                        {checked && <Check className="w-3 h-3" />}
                        {ec.nameFr}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {subCategories.length > 0 && (
            <div className="space-y-2 mb-3">
              {subCategories.map(sc => (
                <div key={sc.id} className="flex items-center gap-2 pl-6">
                  <button
                    onClick={() => handleReorderSubCategory(sc.id, 'up')}
                    disabled={subCategories[0]?.id === sc.id}
                    className="p-0.5 rounded text-gray-300 hover:text-blue-500 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleReorderSubCategory(sc.id, 'down')}
                    disabled={subCategories[subCategories.length - 1]?.id === sc.id}
                    className="p-0.5 rounded text-gray-300 hover:text-blue-500 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  {editingSubCatId === sc.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={editSubCatName}
                        onChange={e => setEditSubCatName(e.target.value)}
                        className="input-field text-xs py-1 px-2 w-40"
                        autoFocus
                        onKeyDown={e => { if (e.key === 'Enter') handleRenameSubCategory(sc.id); if (e.key === 'Escape') setEditingSubCatId(null) }}
                      />
                      <button onClick={() => handleRenameSubCategory(sc.id)} className="p-0.5 text-green-600">
                        <Check className="w-3 h-3" />
                      </button>
                      <button onClick={() => setEditingSubCatId(null)} className="p-0.5 text-gray-400">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">{sc.nameFr}</span>
                      <span className="text-xs text-gray-400">{items.filter(i => i.subCategoryId === sc.id).length}</span>
                      <button
                        onClick={() => { setEditingSubCatId(sc.id); setEditSubCatName(sc.nameFr) }}
                        className="p-0.5 text-gray-300 hover:text-blue-500"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDeleteSubCategory(sc.id)}
                        className="p-0.5 text-gray-300 hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {isPropertyCategory ? (
            <div className="space-y-3">
              {groupedSubCategories.length > 0 && groupedSubCategories.map(sc => (
                <div key={sc.id}>
                  {sc.items.length > 0 && (
                    <>
                      <div className="text-xs font-medium text-purple-600 mb-1.5 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        {sc.nameFr}
                      </div>
                      {sc.items.map(item => (
                        <PropertyItemRow
                          key={item.id}
                          item={item}
                          editingId={editingId}
                          editName={editName}
                          setEditName={setEditName}
                          editValueType={editValueType}
                          setEditValueType={setEditValueType}
                          editUnit={editUnit}
                          setEditUnit={setEditUnit}
                          editSubCategoryId={editSubCategoryId}
                          setEditSubCategoryId={setEditSubCategoryId}
                          editSaving={editSaving}
                          subCategories={subCategories}
                          estateCategories={estateCategories}
                          onStartEdit={startEdit}
                          onCancelEdit={cancelEdit}
                          onSaveEdit={handleSaveEdit}
                          onDeleteItem={handleDeleteItem}
                          onToggleCategory={handleToggleCategory}
                        />
                      ))}
                    </>
                  )}
                </div>
              ))}
              {ungroupedItems.length > 0 && (
                <>
                  {groupedSubCategories.length > 0 && (
                    <div className="text-xs font-medium text-gray-400 mb-1.5 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                      Non classé
                    </div>
                  )}
                  {ungroupedItems.map(item => (
                    <PropertyItemRow
                      key={item.id}
                      item={item}
                      editingId={editingId}
                      editName={editName}
                      setEditName={setEditName}
                      editValueType={editValueType}
                      setEditValueType={setEditValueType}
                      editUnit={editUnit}
                      setEditUnit={setEditUnit}
                      editSubCategoryId={editSubCategoryId}
                      setEditSubCategoryId={setEditSubCategoryId}
                      editSaving={editSaving}
                      subCategories={subCategories}
                      estateCategories={estateCategories}
                      onStartEdit={startEdit}
                      onCancelEdit={cancelEdit}
                      onSaveEdit={handleSaveEdit}
                      onDeleteItem={handleDeleteItem}
                      onToggleCategory={handleToggleCategory}
                    />
                  ))}
                </>
              )}
              {items.length === 0 && <p className="text-sm text-gray-400">Aucun attribut</p>}
            </div>
          ) : (
            <div className="space-y-2">
              {groupedSubCategories.length > 0 && groupedSubCategories.map(sc => (
                <div key={sc.id}>
                  {sc.items.length > 0 && (
                    <>
                      <div className="text-xs font-medium text-purple-600 mb-1 ml-4 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        {sc.nameFr}
                      </div>
                      <div className="flex flex-wrap gap-2 ml-4">
                        {sc.items.map(item => (
                          <ChipItemRow
                            key={item.id}
                            item={item}
                            movingId={movingId}
                            setMovingId={setMovingId}
                            subCategories={subCategories}
                            categories={categories}
                            currentCategory={category}
                            endpoint={endpoint}
                            moveCategoryId={moveCategoryId}
                            setMoveCategoryId={setMoveCategoryId}
                            onDeleteItem={handleDeleteItem}
                            onMoveItemToSubCategory={handleMoveItemToSubCategory}
                            onMoveItemToCategory={handleMoveItemToCategory}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
              {ungroupedItems.length > 0 && (
                <>
                  {groupedSubCategories.length > 0 && (
                    <div className="text-xs font-medium text-gray-400 mb-1 ml-4 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                      Non classé
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {ungroupedItems.map(item => (
                      <ChipItemRow
                        key={item.id}
                        item={item}
                        movingId={movingId}
                        setMovingId={setMovingId}
                        subCategories={subCategories}
                        categories={categories}
                        currentCategory={category}
                        endpoint={endpoint}
                        moveCategoryId={moveCategoryId}
                        setMoveCategoryId={setMoveCategoryId}
                        onDeleteItem={handleDeleteItem}
                        onMoveItemToSubCategory={handleMoveItemToSubCategory}
                        onMoveItemToCategory={handleMoveItemToCategory}
                      />
                    ))}
                  </div>
                </>
              )}
              {items.length === 0 && <p className="text-sm text-gray-400">Aucun attribut</p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function PropertyItemRow({
  item,
  editingId,
  editName,
  setEditName,
  editValueType,
  setEditValueType,
  editUnit,
  setEditUnit,
  editSubCategoryId,
  setEditSubCategoryId,
  editSaving,
  subCategories,
  estateCategories,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDeleteItem,
  onToggleCategory,
}: {
  item: TypeItem;
  editingId: string | null;
  editName: string;
  setEditName: (v: string) => void;
  editValueType: string;
  setEditValueType: (v: string) => void;
  editUnit: string;
  setEditUnit: (v: string) => void;
  editSubCategoryId: string;
  setEditSubCategoryId: (v: string) => void;
  editSaving: boolean;
  subCategories: TypeSubCategory[];
  estateCategories: EstateCategory[];
  onStartEdit: (item: TypeItem) => void;
  onCancelEdit: () => void;
  onSaveEdit: (item: TypeItem) => void;
  onDeleteItem: (id: string) => void;
  onToggleCategory: (itemId: string, catId: string) => void;
}) {
  const isEditing = editingId === item.id
  return (
    <div className="border border-gray-200 rounded-lg p-3">
      {isEditing ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              className="input-field flex-1 text-sm"
              autoFocus
            />
            <select
              value={editValueType}
              onChange={e => setEditValueType(e.target.value)}
              className="input-field w-32 text-sm"
            >
              <option value="text">Texte</option>
              <option value="number">Nombre</option>
              <option value="date">Année</option>
            </select>
            {editValueType === 'number' && (
              <select
                value={editUnit}
                onChange={e => setEditUnit(e.target.value)}
                className="input-field w-28 text-sm"
              >
                <option value="">Sans unité</option>
                <option value="m">m</option>
                <option value="m²">m²</option>
              </select>
            )}
            {subCategories.length > 0 && (
              <select
                value={editSubCategoryId}
                onChange={e => setEditSubCategoryId(e.target.value)}
                className="input-field w-40 text-sm"
              >
                <option value="">Sans sous-catégorie</option>
                {subCategories.map(sc => (
                  <option key={sc.id} value={sc.id}>{sc.nameFr}</option>
                ))}
              </select>
            )}
            <button
              onClick={() => onSaveEdit(item)}
              disabled={editSaving}
              className="p-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              {editSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onCancelEdit}
              className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {estateCategories.map(ec => {
              const checked = (item.estateCategories || []).some(ec2 => ec2.categoryId === ec.id)
              return (
                <label
                  key={ec.id}
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-green-50 border-green-300 text-green-700'
                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(item.id, ec.id)}
                    className="sr-only"
                  />
                  {checked && <Check className="w-3 h-3" />}
                  {ec.nameFr}
                </label>
              )
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm text-gray-900">{item.nameFr}</span>
              {item.valueType && item.valueType !== 'text' && (
                <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                  {item.valueType === 'number' ? `Nombre${item.unit ? ` (${item.unit})` : ''}` : 'Année'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onStartEdit(item)}
                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                title="Modifier"
              >
                <Pencil className="w-3 h-3" />
              </button>
              <button
                onClick={() => onDeleteItem(item.id)}
                className="p-1 text-red-400 hover:text-red-600 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {estateCategories.map(ec => {
              const checked = (item.estateCategories || []).some(ec2 => ec2.categoryId === ec.id)
              return (
                <label
                  key={ec.id}
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-green-50 border-green-300 text-green-700'
                      : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(item.id, ec.id)}
                    className="sr-only"
                  />
                  {checked && <Check className="w-3 h-3" />}
                  {ec.nameFr}
                </label>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function ChipItemRow({
  item,
  movingId,
  setMovingId,
  subCategories,
  categories,
  currentCategory,
  endpoint,
  moveCategoryId,
  setMoveCategoryId,
  onDeleteItem,
  onMoveItemToSubCategory,
  onMoveItemToCategory,
}: {
  item: TypeItem;
  movingId: string | null;
  setMovingId: (v: string | null) => void;
  subCategories: TypeSubCategory[];
  categories: TypeCategory[];
  currentCategory: TypeCategory;
  endpoint: string;
  moveCategoryId: string | null;
  setMoveCategoryId: (v: string | null) => void;
  onDeleteItem: (id: string) => void;
  onMoveItemToSubCategory: (itemId: string, subCatId: string) => void;
  onMoveItemToCategory: (itemId: string, catId: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group">
      <span>{item.nameFr}</span>
      {movingId === item.id ? (
        <select
          className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white"
          onChange={(e) => {
            if (e.target.value !== undefined) onMoveItemToSubCategory(item.id, e.target.value)
            else setMovingId(null)
          }}
          onBlur={() => setMovingId(null)}
          autoFocus
        >
          {subCategories.map(sc => (
            <option key={sc.id} value={sc.id}>{sc.nameFr}</option>
          ))}
          <option value="">Non classé</option>
        </select>
      ) : moveCategoryId === item.id ? (
        <select
          className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white"
          onChange={(e) => {
            if (e.target.value) onMoveItemToCategory(item.id, e.target.value)
            else setMoveCategoryId(null)
          }}
          onBlur={() => setMoveCategoryId(null)}
          autoFocus
        >
          {categories.filter(c => c.id !== currentCategory.id).map(c => (
            <option key={c.id} value={c.id}>{c.nameFr}</option>
          ))}
        </select>
      ) : (
        <>
          {subCategories.length > 0 && (
            <button
              onClick={() => { setMovingId(movingId === item.id ? null : item.id); setMoveCategoryId(null) }}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-purple-400 hover:text-purple-600"
              title="Changer de sous-catégorie"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={() => { setMoveCategoryId(moveCategoryId === item.id ? null : item.id); setMovingId(null) }}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-400 hover:text-blue-600"
            title="Déplacer vers une autre catégorie"
          >
            <ArrowRightLeft className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDeleteItem(item.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600"
          >
            <X className="w-3 h-3" />
          </button>
        </>
      )}
    </div>
  )
}
