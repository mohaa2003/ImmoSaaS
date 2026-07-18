'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Building2, User, Camera, ArrowRight, ArrowLeft, Check,
  Loader2, CheckCircle2, X, Upload, Film,
} from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'
import WilayaCommuneSelect from '@/components/ui/WilayaCommuneSelect'
import { convertToDa, convertFromDa } from '@/lib/utils'

interface Category { id: string; nameFr: string; nameAr: string; nameEn: string; icon?: string | null }
interface TypeItem { id: string; nameFr: string; nameAr: string; nameEn: string; icon?: string | null; valueType?: string; unit?: string; subCategoryId?: string | null; subCategory?: { id: string; nameFr: string } | null; estateCategories?: Array<{ categoryId: string }> }
interface UploadedImage { url: string; publicId: string; width: number; height: number }

const MAX_IMAGES = 10
const MAX_FILE_SIZE = 8 * 1024 * 1024

export default function DeposerPage() {
  const t = useTranslations('propertyRequest')
  const [step, setStep] = useState(1)
  const [categories, setCategories] = useState<Category[]>([])
  const [propertyTypes, setPropertyTypes] = useState<TypeItem[]>([])
  const [equipmentTypes, setEquipmentTypes] = useState<TypeItem[]>([])
  const [functionalityTypes, setFunctionalityTypes] = useState<TypeItem[]>([])
  const [nearbyTypes, setNearbyTypes] = useState<TypeItem[]>([])
  const [legalPaperTypes, setLegalPaperTypes] = useState<TypeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const locale = useLocale()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    title: '',
    categoryId: '',
    transaction: 'SALE',
    price: '',
    priceUnit: 'DA',
    negotiatePrice: false,
    city: '',
    district: '',
    address: '',
    locationUrl: '',
    surface: '',
    description: '',
    videoUrl: '',
    ownerName: '',
    ownerPhone: '',
    ownerWhatsapp: '',
    ownerEmail: '',
  })

  const [images, setImages] = useState<UploadedImage[]>([])
  const [uploading, setUploading] = useState(false)
  const [propertyValues, setPropertyValues] = useState<Record<string, string>>({})
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([])
  const [selectedFunctionalities, setSelectedFunctionalities] = useState<string[]>([])
  const [selectedNearby, setSelectedNearby] = useState<string[]>([])
  const [selectedLegalPapers, setSelectedLegalPapers] = useState<string[]>([])

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/types/property').then((r) => r.json()),
      fetch('/api/types/equipment').then((r) => r.json()),
      fetch('/api/types/functionality').then((r) => r.json()),
      fetch('/api/types/nearby').then((r) => r.json()),
      fetch('/api/types/legal').then((r) => r.json()),
    ])
      .then(([catData, propData, eqData, funcData, nearData, legalData]) => {
        setCategories(Array.isArray(catData) ? catData : catData.categories || [])
        setPropertyTypes(Array.isArray(propData) ? propData : [])
        setEquipmentTypes(Array.isArray(eqData) ? eqData : [])
        setFunctionalityTypes(Array.isArray(funcData) ? funcData : [])
        setNearbyTypes(Array.isArray(nearData) ? nearData : [])
        setLegalPaperTypes(Array.isArray(legalData) ? legalData : [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  const filteredPropertyTypes = form.categoryId
    ? propertyTypes.filter((pt) => pt.estateCategories?.some((ec) => ec.categoryId === form.categoryId))
    : [];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const remaining = MAX_IMAGES - images.length
    if (remaining <= 0) {
      setError(t('maxImagesReached'))
      return
    }

    const toUpload = Array.from(files).slice(0, remaining)
    setUploading(true)
    setError('')

    const formData = new FormData()
    toUpload.forEach((file) => {
      if (file.size <= MAX_FILE_SIZE) {
        formData.append('files', file)
      }
    })

    try {
      const res = await fetch('/api/upload/public', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.files) {
        setImages((prev) => [...prev, ...data.files])
      }
      if (data.errors?.length) {
        setError(data.errors.join(', '))
      }
    } catch {
      setError(t('uploadError'))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
  }

  const toggleListItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, id: string) => {
    setList((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id])
  }

  const toggleProperty = (id: string) => {
    setPropertyValues((prev) => {
      if (prev[id] !== undefined) {
        const next = { ...prev }
        delete next[id]
        return next
      }
      return { ...prev, [id]: '' }
    })
  }

  const step1Valid = form.title.trim() && form.city.trim() && form.transaction && form.description.trim().length >= 20 && form.surface.trim()
  const step2Valid = true
  const step3Valid = form.ownerName.trim() && form.ownerPhone.trim()
  const canProceed = step === 1 ? step1Valid : step === 2 ? step2Valid : step3Valid

  const handleSubmit = async () => {
    if (!step3Valid) return
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/property-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: form.negotiatePrice ? undefined : (form.price ? convertToDa(Number(form.price), form.priceUnit) : undefined),
          priceUnit: form.priceUnit,
          surface: form.surface ? Number(form.surface) : undefined,
          data: {
            images,
            videoUrl: form.videoUrl || null,
            propertyTypeIds: Object.keys(propertyValues),
            propertyValues,
            equipmentTypeIds: selectedEquipment,
            functionalityTypeIds: selectedFunctionalities,
            nearbyTypeIds: selectedNearby,
            legalPaperTypeIds: selectedLegalPapers,
          },
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erreur lors de l\'envoi')
      }

      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-3">{t('successTitle')}</h1>
          <p className="text-neutral-500 mb-8">{t('successMessage')}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors"
          >
            {t('backHome')}
          </Link>
        </div>
      </div>
    )
  }

  const categoryName = (c: Category) => {
    if (locale === 'ar') return `${c.icon || ''} ${c.nameAr}`
    if (locale === 'en') return `${c.icon || ''} ${c.nameEn}`
    return `${c.icon || ''} ${c.nameFr}`
  }

  const typeName = (p: TypeItem) => {
    if (locale === 'ar') return `${p.icon || ''} ${p.nameAr}`
    if (locale === 'en') return `${p.icon || ''} ${p.nameEn}`
    return `${p.icon || ''} ${p.nameFr}`
  }

  const steps = [
    { num: 1, label: t('step1') },
    { num: 2, label: t('step2Media') },
    { num: 3, label: t('step3Contact') },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">{t('title')}</h1>
          <p className="text-neutral-500">{t('subtitle')}</p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-8">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= s.num ? 'bg-brand-600 text-white' : 'bg-neutral-200 text-neutral-500'
              }`}>
                {step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-sm hidden sm:inline ${step >= s.num ? 'text-neutral-900 font-medium' : 'text-neutral-400'}`}>
                {s.label}
              </span>
              {i < steps.length - 1 && <div className="w-8 h-px bg-neutral-200 mx-1" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm mb-6">{error}</div>
        )}

        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-5 h-5 text-brand-600" />
                <h2 className="font-semibold text-neutral-900">{t('step1')}</h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('titleLabel')}</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="input-field"
                  placeholder={t('titlePlaceholder')}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('transactionLabel')}</label>
                  <select
                    value={form.transaction}
                    onChange={(e) => update('transaction', e.target.value)}
                    className="input-field"
                  >
                    <option value="SALE">{t('forSale')}</option>
                    <option value="RENT">{t('forRent')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('categoryLabel')}</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => update('categoryId', e.target.value)}
                    className="input-field"
                    disabled={loading}
                  >
                    <option value="">{t('categoryPlaceholder')}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{categoryName(c)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('priceLabel')}</label>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.negotiatePrice}
                        onChange={(e) => setForm({ ...form, negotiatePrice: e.target.checked, price: e.target.checked ? '' : form.price })}
                        className="w-4 h-4 accent-green-600"
                      />
                      <span className="text-sm text-neutral-600">{locale === 'ar' ? 'قابل للتفاوض' : locale === 'en' ? 'Negotiable' : 'À négocier'}</span>
                    </label>
                  </div>
                  {!form.negotiatePrice && (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={form.price}
                        onChange={(e) => update('price', e.target.value)}
                        className="input-field flex-1"
                        placeholder="ex: 2500"
                        min="0"
                        max={form.priceUnit === 'MD' ? 99999 : form.priceUnit === 'M' ? 99999999 : 999999999999}
                      />
                      <select
                        value={form.priceUnit}
                        onChange={(e) => {
                          const newUnit = e.target.value;
                          const daValue = form.price ? convertToDa(parseFloat(form.price), form.priceUnit) : 0;
                          const converted = convertFromDa(daValue, newUnit);
                          setForm((prev) => ({ ...prev, priceUnit: newUnit, price: converted ? String(converted) : prev.price }));
                        }}
                        className="input-field w-40"
                      >
                        <option value="DA">DA (Dinars)</option>
                        <option value="M">M Cts</option>
                        <option value="MD">MD Cts</option>
                      </select>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('surfaceLabel')} *</label>
                  <input
                    type="number"
                    value={form.surface}
                    onChange={(e) => update('surface', e.target.value)}
                    className="input-field"
                    placeholder="ex: 120"
                    min="0"
                    required
                  />
                </div>
              </div>

              <WilayaCommuneSelect
                wilaya={form.city}
                commune={form.district}
                onWilayaChange={(v) => update('city', v)}
                onCommuneChange={(v) => update('district', v)}
                required
              />

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('addressLabel')}</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('locationUrlLabel')}</label>
                <input
                  type="url"
                  value={form.locationUrl}
                  onChange={(e) => update('locationUrl', e.target.value)}
                  className="input-field"
                  placeholder={t('locationUrlPlaceholder')}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('descriptionLabel')} * <span className="text-neutral-400 text-xs">(min. 20 caractères)</span></label>
                <textarea
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                  placeholder={t('descriptionPlaceholder')}
                  required
                  minLength={20}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <Camera className="w-5 h-5 text-brand-600" />
                <h2 className="font-semibold text-neutral-900">{t('step2Media')}</h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">{t('imagesLabel')}</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <div className="flex flex-wrap gap-3 mb-3">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-neutral-200 group">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {images.length < MAX_IMAGES && (
                    <label
                      htmlFor="image-upload"
                      className="w-24 h-24 rounded-lg border-2 border-dashed border-neutral-300 flex flex-col items-center justify-center text-neutral-400 hover:border-brand-400 hover:text-brand-500 cursor-pointer transition-colors"
                    >
                      {uploading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mb-1" />
                          <span className="text-xs">{t('addImage')}</span>
                        </>
                      )}
                    </label>
                  )}
                </div>
                <p className="text-xs text-neutral-400">{t('imagesHint')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('videoUrlLabel')}</label>
                <div className="relative">
                  <Film className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="url"
                    value={form.videoUrl}
                    onChange={(e) => update('videoUrl', e.target.value)}
                    className="input-field pl-10"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
                <p className="text-xs text-neutral-400 mt-1">{t('videoUrlHint')}</p>
              </div>

              {filteredPropertyTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">{t('propertyTypesLabel')}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredPropertyTypes.map((pt) => {
                      const selected = propertyValues[pt.id] !== undefined
                      return (
                        <div key={pt.id} className={`flex items-center gap-2 rounded-lg border p-2 transition-colors ${selected ? 'bg-brand-50 border-brand-300' : 'bg-white border-neutral-200'}`}>
                          <button
                            type="button"
                            onClick={() => toggleProperty(pt.id)}
                            className={`px-3 py-1.5 rounded-full text-sm border transition-colors flex-shrink-0 ${
                              selected
                                ? 'bg-brand-500 text-white border-brand-500'
                                : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300'
                            }`}
                          >
                            {typeName(pt)}
                          </button>
                          {selected && (
                            <input
                              type={pt.valueType === 'number' ? 'number' : pt.valueType === 'date' ? 'number' : 'text'}
                              value={propertyValues[pt.id] || ''}
                              onChange={(e) => setPropertyValues((prev) => ({ ...prev, [pt.id]: e.target.value }))}
                              className="flex-1 min-w-0 px-2.5 py-1.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                              placeholder={pt.valueType === 'number' ? 'Ex: 3' : pt.valueType === 'date' ? 'Ex: 2020' : 'Valeur...'}
                              min={pt.valueType === 'number' ? '0' : undefined}
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {equipmentTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">{t('equipmentTypesLabel')}</label>
                  <div className="flex flex-wrap gap-2">
                    {equipmentTypes.map((et) => (
                      <button
                        key={et.id}
                        type="button"
                        onClick={() => toggleListItem(selectedEquipment, setSelectedEquipment, et.id)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          selectedEquipment.includes(et.id)
                            ? 'bg-brand-50 border-brand-300 text-brand-700'
                            : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        {typeName(et)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {functionalityTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">{t('functionalityTypesLabel')}</label>
                  <div className="flex flex-wrap gap-2">
                    {functionalityTypes.map((ft) => (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => toggleListItem(selectedFunctionalities, setSelectedFunctionalities, ft.id)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          selectedFunctionalities.includes(ft.id)
                            ? 'bg-brand-50 border-brand-300 text-brand-700'
                            : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        {typeName(ft)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {nearbyTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">{t('nearbyTypesLabel')}</label>
                  <div className="flex flex-wrap gap-2">
                    {nearbyTypes.map((nt) => (
                      <button
                        key={nt.id}
                        type="button"
                        onClick={() => toggleListItem(selectedNearby, setSelectedNearby, nt.id)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          selectedNearby.includes(nt.id)
                            ? 'bg-brand-50 border-brand-300 text-brand-700'
                            : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        {typeName(nt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {legalPaperTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">{t('legalPaperTypesLabel')}</label>
                  <div className="flex flex-wrap gap-2">
                    {legalPaperTypes.map((lt) => (
                      <button
                        key={lt.id}
                        type="button"
                        onClick={() => toggleListItem(selectedLegalPapers, setSelectedLegalPapers, lt.id)}
                        className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                          selectedLegalPapers.includes(lt.id)
                            ? 'bg-brand-50 border-brand-300 text-brand-700'
                            : 'bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        {typeName(lt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-5 h-5 text-brand-600" />
                <h2 className="font-semibold text-neutral-900">{t('step3Contact')}</h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('nameLabel')}</label>
                <input
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => update('ownerName', e.target.value)}
                  className="input-field"
                  placeholder={t('namePlaceholder')}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('phoneLabel')}</label>
                  <input
                    type="tel"
                    value={form.ownerPhone}
                    onChange={(e) => update('ownerPhone', e.target.value)}
                    className="input-field"
                    placeholder={t('phonePlaceholder')}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('whatsappLabel')}</label>
                  <input
                    type="tel"
                    value={form.ownerWhatsapp}
                    onChange={(e) => update('ownerWhatsapp', e.target.value)}
                    className="input-field"
                    placeholder={t('whatsappPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('emailLabel')}</label>
                <input
                  type="email"
                  value={form.ownerEmail}
                  onChange={(e) => update('ownerEmail', e.target.value)}
                  className="input-field"
                  placeholder={t('emailPlaceholder')}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-neutral-100">
            {step === 1 ? (
              <Link href="/" className="px-4 py-2 text-neutral-500 hover:text-neutral-700 text-sm">
                {t('cancel')}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1.5 px-4 py-2 text-neutral-500 hover:text-neutral-700 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('previous')}
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={!canProceed}
                className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                {t('next')}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !step3Valid}
                className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {t('submit')}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
