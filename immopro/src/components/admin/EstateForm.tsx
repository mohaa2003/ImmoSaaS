'use client';

import { useState, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Loader2 } from 'lucide-react';
import { convertToDa, convertFromDa } from '@/lib/utils';
import WilayaCommuneSelect from '@/components/ui/WilayaCommuneSelect';

interface Owner { id: string; name: string }
interface Category { id: string; nameFr: string }

interface SubCatRef { id: string; nameFr: string }
interface EstateCatRef { categoryId: string }

interface TypeItemBase {
  id: string;
  nameFr: string;
  subCategoryId?: string | null;
  subCategory?: SubCatRef | null;
}

interface TypeItemWithProps extends TypeItemBase {
  valueType?: string;
  unit?: string | null;
  estateCategories?: EstateCatRef[];
}

interface TypeCategoryData {
  id: string;
  nameFr: string;
  slug: string;
  isSystem: boolean;
  order: number;
  properties: TypeItemWithProps[];
  equipmentTypes: TypeItemBase[];
  functionalityTypes: TypeItemBase[];
  nearbyTypes: TypeItemBase[];
  legalPaperTypes: TypeItemBase[];
}

type ModelTag = 'property' | 'equipment' | 'functionality' | 'nearby' | 'legal';

interface MergedItem extends TypeItemBase {
  _model: ModelTag;
  valueType?: string;
  unit?: string | null;
  estateCategories?: EstateCatRef[];
}

interface SubCategoryGroup<T> {
  id: string | null;
  name: string;
  items: T[];
}

function groupBySubCategory<T extends { subCategoryId?: string | null; subCategory?: SubCatRef | null }>(items: T[]): SubCategoryGroup<T>[] {
  const map = new Map<string, SubCategoryGroup<T>>()
  const ungrouped: T[] = []

  for (const item of items) {
    if (item.subCategoryId && item.subCategory) {
      if (!map.has(item.subCategoryId)) {
        map.set(item.subCategoryId, { id: item.subCategoryId, name: item.subCategory.nameFr, items: [] })
      }
      map.get(item.subCategoryId)!.items.push(item)
    } else {
      ungrouped.push(item)
    }
  }

  const groups = Array.from(map.values())
  if (ungrouped.length > 0) {
    groups.push({ id: null, name: 'Autres', items: ungrouped })
  }
  return groups
}

interface Props {
  estate?: Record<string, unknown>;
  owners: Owner[];
  categories: Category[];
  typeCategories: TypeCategoryData[];
}

export default function EstateForm({
  estate, owners, categories, typeCategories
}: Props) {
  const router = useRouter();
  const isEdit = !!estate;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    titleFr: (estate?.titleFr as string) || '',
    titleAr: (estate?.titleAr as string) || '',
    titleEn: (estate?.titleEn as string) || '',
    descriptionFr: (estate?.descriptionFr as string) || '',
    descriptionAr: (estate?.descriptionAr as string) || '',
    descriptionEn: (estate?.descriptionEn as string) || '',
    categoryId: (estate?.categoryId as string) || '',
    ownerId: (estate?.ownerId as string) || '',
    transaction: (estate?.transaction as string) || 'SALE',
    status: (estate?.status as string) || 'AVAILABLE',
    price: estate?.price ? String(convertFromDa(estate.price as number, (estate?.priceUnit as string) || 'DA')) : '',
    priceUnit: (estate?.priceUnit as string) || 'DA',
    negotiatePrice: !estate?.price,
    city: (estate?.city as string) || '',
    district: (estate?.district as string) || '',
    address: (estate?.address as string) || '',
    locationUrl: (estate?.locationUrl as string) || '',
    videoUrl: (estate?.videoUrl as string) || '',
    surface: String((estate?.surface as number) || ''),
    featured: (estate?.featured as boolean) || false,
    showCommission: (estate?.showCommission as boolean) || false,
  });

  const [images, setImages] = useState<Array<{ url: string; isMain: boolean }>>(
    (estate?.images as Array<{ url: string; isMain: boolean }>) || []
  );
  const [propertyValues, setPropertyValues] = useState<Record<string, string>>(() => {
    const props = ((estate as Record<string, unknown>)?.properties as Array<{ propertyTypeId: string; value?: string }>) || [];
    return props.reduce<Record<string, string>>((acc, p) => {
      acc[p.propertyTypeId] = p.value || '';
      return acc;
    }, {});
  });
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(
    ((estate as Record<string, unknown>)?.equipments as Array<{ equipmentTypeId: string }>)?.map((e) => e.equipmentTypeId) || []
  );
  const [selectedFunctionalities, setSelectedFunctionalities] = useState<string[]>(
    ((estate as Record<string, unknown>)?.functionalities as Array<{ functionalityTypeId: string }>)?.map((f) => f.functionalityTypeId) || []
  );
  const [selectedNearby, setSelectedNearby] = useState<string[]>(
    ((estate as Record<string, unknown>)?.nearbyPlaces as Array<{ nearbyTypeId: string }>)?.map((n) => n.nearbyTypeId) || []
  );
  const [selectedLegalPapers, setSelectedLegalPapers] = useState<string[]>(
    ((estate as Record<string, unknown>)?.legalPapers as Array<{ legalPaperTypeId: string }>)?.map((l) => l.legalPaperTypeId) || []
  );

  const handleImageUpload = async (files: FileList) => {
    setUploadingImages(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const data = await res.json();
        setImages((prev) => [...prev, { url: data.url, isMain: prev.length === 0 }]);
      }
    }
    setUploadingImages(false);
  };

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setList((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const toggleProperty = (id: string) => {
    setPropertyValues((prev) => {
      if (prev[id] !== undefined) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: '' };
    });
  };

  const toggleMergedItem = (item: MergedItem) => {
    switch (item._model) {
      case 'property': toggleProperty(item.id); break;
      case 'equipment': toggleItem(selectedEquipment, setSelectedEquipment, item.id); break;
      case 'functionality': toggleItem(selectedFunctionalities, setSelectedFunctionalities, item.id); break;
      case 'nearby': toggleItem(selectedNearby, setSelectedNearby, item.id); break;
      case 'legal': toggleItem(selectedLegalPapers, setSelectedLegalPapers, item.id); break;
    }
  };

  const isMergedItemSelected = (item: MergedItem): boolean => {
    switch (item._model) {
      case 'property': return propertyValues[item.id] !== undefined;
      case 'equipment': return selectedEquipment.includes(item.id);
      case 'functionality': return selectedFunctionalities.includes(item.id);
      case 'nearby': return selectedNearby.includes(item.id);
      case 'legal': return selectedLegalPapers.includes(item.id);
    }
  };

  const sections = useMemo(() => {
    return typeCategories.map(cat => {
      const items: MergedItem[] = [
        ...(cat.properties || []).map(i => ({ ...i, _model: 'property' as const })),
        ...(cat.equipmentTypes || []).map(i => ({ ...i, _model: 'equipment' as const })),
        ...(cat.functionalityTypes || []).map(i => ({ ...i, _model: 'functionality' as const })),
        ...(cat.nearbyTypes || []).map(i => ({ ...i, _model: 'nearby' as const })),
        ...(cat.legalPaperTypes || []).map(i => ({ ...i, _model: 'legal' as const })),
      ];
      items.sort((a, b) => a.nameFr.localeCompare(b.nameFr));
      return { id: cat.id, nameFr: cat.nameFr, slug: cat.slug, items };
    }).filter(section => section.items.length > 0);
  }, [typeCategories]);

  const propertyTypeSections = sections.filter(s => s.slug === 'propriete-de-bien');
  const otherSections = sections.filter(s => s.slug !== 'propriete-de-bien');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
      ...form,
      price: form.negotiatePrice ? null : (form.price ? convertToDa(parseFloat(form.price), form.priceUnit) : null),
      priceUnit: form.priceUnit,
      showCommission: form.transaction === 'SALE' ? form.showCommission : false,
      surface: form.surface ? parseFloat(form.surface) : undefined,
      images,
      propertyTypeIds: Object.keys(propertyValues),
      propertyValues,
      equipmentTypeIds: selectedEquipment,
      functionalityTypeIds: selectedFunctionalities,
      nearbyTypeIds: selectedNearby,
      legalPaperTypeIds: selectedLegalPapers,
    };

    const url = isEdit ? `/api/estates/${estate!.id}` : '/api/estates';
    const method = isEdit ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      const errMsg = typeof data.error === 'string' ? data.error : Array.isArray(data.error) ? data.error.map((e: any) => e.message || String(e)).join(', ') : 'Une erreur est survenue'; setError(errMsg);
      setLoading(false);
      return;
    }

    router.push('/admin/estates');
    router.refresh();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-playfair font-bold text-gray-900">
          {isEdit ? 'Modifier le bien' : 'Ajouter un bien'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isEdit ? 'Modifiez les informations du bien' : 'Remplissez les informations du nouveau bien'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">{error}</div>
        )}

        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Informations de base</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre (Français) *</label>
              <input
                type="text"
                value={form.titleFr}
                onChange={(e) => setForm({ ...form, titleFr: e.target.value })}
                required
                className="input-field"
                placeholder="ex: Appartement F3 moderne à Alger"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre (Arabe)</label>
              <input
                type="text"
                value={form.titleAr}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                className="input-field text-right"
                dir="rtl"
                placeholder="العنوان بالعربية"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre (Anglais)</label>
              <input
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="input-field"
                placeholder="Title in English"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Français) * <span className="text-gray-400 text-xs">(min. 20 caractères)</span></label>
            <textarea
              value={form.descriptionFr}
              onChange={(e) => setForm({ ...form, descriptionFr: e.target.value })}
              required
              minLength={20}
              rows={4}
              className="input-field resize-none"
              placeholder="Description détaillée du bien..."
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (Arabe)</label>
              <textarea
                value={form.descriptionAr}
                onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                rows={3}
                className="input-field resize-none text-right"
                dir="rtl"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (Anglais)</label>
              <textarea
                value={form.descriptionEn}
                onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                rows={3}
                className="input-field resize-none"
              />
            </div>
          </div>
        </div>

        {/* Category & Type */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Catégorie & Transaction</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                required
                className="input-field"
              >
                <option value="">Sélectionner...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameFr}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction *</label>
              <select
                value={form.transaction}
                onChange={(e) => setForm({ ...form, transaction: e.target.value })}
                className="input-field"
              >
                <option value="SALE">Vente</option>
                <option value="RENT">Location</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option value="AVAILABLE">Disponible</option>
                <option value="UNAVAILABLE">Indisponible</option>
                <option value="RENTED">Loué</option>
                <option value="SOLD">Vendu</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Propriétaire</label>
              <select
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                className="input-field"
              >
                <option value="">Aucun</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="featured"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 accent-green-600"
            />
            <label htmlFor="featured" className="text-sm text-gray-700">Mettre en avant (Featured)</label>
          </div>
        </div>

        {/* Price & Location */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Prix & Localisation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.negotiatePrice}
                    onChange={(e) => setForm({ ...form, negotiatePrice: e.target.checked, price: e.target.checked ? '' : form.price })}
                    className="w-4 h-4 accent-green-600"
                  />
                  <span className="text-sm text-gray-700">À négocier</span>
                </label>
              </div>
              {!form.negotiatePrice && (
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    min="0"
                    max={form.priceUnit === 'MD' ? 99999 : form.priceUnit === 'M' ? 99999999 : 999999999999}
                    className="input-field flex-1"
                    placeholder="ex: 2500"
                  />
                   <select
                    value={form.priceUnit}
                    onChange={(e) => {
                      const newUnit = e.target.value;
                      const daValue = form.price ? convertToDa(parseFloat(form.price), form.priceUnit) : 0;
                      const converted = convertFromDa(daValue, newUnit);
                      setForm({ ...form, priceUnit: newUnit, price: converted ? String(converted) : form.price });
                    }}
                    className="input-field w-44"
                  >
                    <option value="DA">DA (Dinars)</option>
                    <option value="M">M Cts</option>
                    <option value="MD">MD Cts</option>
                  </select>
                </div>
              )}
              {form.transaction === 'SALE' && (
                <div className="flex items-center gap-3 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.showCommission}
                      disabled={form.negotiatePrice}
                      onChange={(e) => setForm({ ...form, showCommission: e.target.checked })}
                      className="w-4 h-4 accent-green-600 disabled:opacity-40"
                    />
                    <span className="text-sm text-gray-700">Afficher le prix + commission agence (1%)</span>
                  </label>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Superficie (m²) *</label>
              <input
                type="number"
                value={form.surface}
                onChange={(e) => setForm({ ...form, surface: e.target.value })}
                required
                min="0"
                className="input-field"
                placeholder="ex: 85"
              />
            </div>
            <div className="md:col-span-3">
              <WilayaCommuneSelect
                wilaya={form.city}
                commune={form.district}
                onWilayaChange={(v) => setForm((prev) => ({ ...prev, city: v }))}
                onCommuneChange={(v) => setForm((prev) => ({ ...prev, district: v }))}
                required
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Adresse complète</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                className="input-field"
                placeholder="ex: Rue Didouche Mourad, Alger Centre"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Lien Google Maps</label>
              <input
                type="url"
                value={form.locationUrl}
                onChange={(e) => setForm({ ...form, locationUrl: e.target.value })}
                className="input-field"
                placeholder="https://maps.google.com/?q=..."
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Photos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-gray-200">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
                {img.isMain && (
                  <span className="absolute top-1 left-1 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded">
                    Principal
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
                {!img.isMain && (
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.map((im, j) => ({ ...im, isMain: j === i })))}
                    className="absolute bottom-1 left-1 bg-white/90 text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity text-green-700 font-medium"
                  >
                    Principal
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImages}
              className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-green-400 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-green-600 transition-colors"
            >
              {uploadingImages ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  <span className="text-xs">Ajouter</span>
                </>
              )}
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
          />
        </div>

        {/* Video */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Vidéo (optionnel)</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lien vidéo (YouTube, Vimeo...)</label>
            <input
              type="url"
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              className="input-field"
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
        </div>

        {/* Dynamic sections from TypeCategories */}
        {sections.map(section => {
          const isPropertySection = section.slug === 'propriete-de-bien';
          if (isPropertySection) {
            const propItems = section.items.filter(i => i._model === 'property');
            const groups = groupBySubCategory(propItems);
            const hasSubCats = groups.length > 1 || groups.some(g => g.id !== null);
            return (
              <div key={section.id} className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 mb-4">{section.nameFr}</h2>
                {!form.categoryId && (
                  <p className="text-sm text-gray-400">Sélectionnez d'abord une catégorie pour afficher les propriétés</p>
                )}
                {form.categoryId && propItems.length === 0 && (
                  <p className="text-sm text-gray-400">Aucune propriété configurée</p>
                )}
                {form.categoryId && hasSubCats ? (
                  groups.map(group => (
                    <div key={group.id || '__ungrouped'} className="mb-3">
                      {hasSubCats && (
                        <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">{group.name}</h3>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.items.map((item) => {
                          const mi = item as MergedItem;
                          const selected = propertyValues[mi.id] !== undefined;
                          return (
                            <div key={mi.id} className={`flex items-center gap-2 rounded-lg border p-2 transition-colors ${selected ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200'}`}>
                              <button
                                type="button"
                                onClick={() => toggleProperty(mi.id)}
                                className={`px-3 py-1.5 rounded-full text-sm border transition-colors flex-shrink-0 ${
                                  selected
                                    ? 'bg-green-600 text-white border-green-600'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                                }`}
                              >
                                {mi.nameFr}
                              </button>
                              {selected && (
                                <div className="flex items-center gap-1 flex-1 min-w-0">
                                  <input
                                    type={mi.valueType === 'number' ? 'number' : mi.valueType === 'date' ? 'number' : 'text'}
                                    value={propertyValues[mi.id] || ''}
                                    onChange={(e) => setPropertyValues((prev) => ({ ...prev, [mi.id]: e.target.value }))}
                                    className="flex-1 min-w-0 input-field text-sm"
                                    placeholder={mi.valueType === 'number' ? 'Ex: 3' : mi.valueType === 'date' ? 'Ex: 2020' : 'Valeur...'}
                                    min={mi.valueType === 'number' ? '0' : undefined}
                                  />
                                  {mi.valueType === 'number' && mi.unit && (
                                    <span className="text-xs text-gray-500 whitespace-nowrap">{mi.unit}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : form.categoryId ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {propItems.map((item) => {
                      const mi = item as MergedItem;
                      const selected = propertyValues[mi.id] !== undefined;
                      return (
                        <div key={mi.id} className={`flex items-center gap-2 rounded-lg border p-2 transition-colors ${selected ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200'}`}>
                          <button
                            type="button"
                            onClick={() => toggleProperty(mi.id)}
                            className={`px-3 py-1.5 rounded-full text-sm border transition-colors flex-shrink-0 ${
                              selected
                                ? 'bg-green-600 text-white border-green-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                            }`}
                          >
                            {mi.nameFr}
                          </button>
                          {selected && (
                            <div className="flex items-center gap-1 flex-1 min-w-0">
                              <input
                                type={mi.valueType === 'number' ? 'number' : mi.valueType === 'date' ? 'number' : 'text'}
                                value={propertyValues[mi.id] || ''}
                                onChange={(e) => setPropertyValues((prev) => ({ ...prev, [mi.id]: e.target.value }))}
                                className="flex-1 min-w-0 input-field text-sm"
                                placeholder={mi.valueType === 'number' ? 'Ex: 3' : mi.valueType === 'date' ? 'Ex: 2020' : 'Valeur...'}
                                min={mi.valueType === 'number' ? '0' : undefined}
                              />
                              {mi.valueType === 'number' && mi.unit && (
                                <span className="text-xs text-gray-500 whitespace-nowrap">{mi.unit}</span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }

          const nonPropItems = section.items.filter(i => i._model !== 'property');
          if (nonPropItems.length === 0 && !isPropertySection) return null;
          const groups = groupBySubCategory(nonPropItems);
          const hasSubCats = groups.length > 1 || groups.some(g => g.id !== null);

          return (
            <div key={section.id} className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">{section.nameFr}</h2>
              {hasSubCats ? (
                groups.map(group => (
                  <div key={group.id || '__ungrouped'} className="mb-3">
                    {hasSubCats && (
                      <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">{group.name}</h3>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((item) => {
                        const mi = item as MergedItem;
                        const selected = isMergedItemSelected(mi);
                        return (
                          <button
                            key={mi.id}
                            type="button"
                            onClick={() => toggleMergedItem(mi)}
                            className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                              selected
                                ? 'bg-green-600 text-white border-green-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                            }`}
                          >
                            {mi.nameFr}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nonPropItems.map((item) => {
                    const mi = item as MergedItem;
                    const selected = isMergedItemSelected(mi);
                    return (
                      <button
                        key={mi.id}
                        type="button"
                        onClick={() => toggleMergedItem(mi)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          selected
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
                        }`}
                      >
                        {mi.nameFr}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-6 py-2.5 rounded-xl flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              isEdit ? 'Enregistrer les modifications' : 'Créer le bien'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
