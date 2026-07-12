'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Building2, User, ArrowRight, ArrowLeft, Check, Loader2, CheckCircle2 } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'

interface Category { id: string; nameFr: string; nameAr: string; nameEn: string; icon?: string | null }

export default function DeposerPage() {
  const t = useTranslations('propertyRequest')
  const [step, setStep] = useState(1)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const locale = useLocale()

  const [form, setForm] = useState({
    title: '',
    categoryId: '',
    transaction: 'SALE',
    price: '',
    city: '',
    district: '',
    address: '',
    locationUrl: '',
    surface: '',
    rooms: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
    ownerName: '',
    ownerPhone: '',
    ownerWhatsapp: '',
    ownerEmail: '',
  })

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : data.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  const step1Valid = form.title.trim() && form.city.trim() && form.transaction
  const step2Valid = form.ownerName.trim() && form.ownerPhone.trim()
  const canProceed = step === 1 ? step1Valid : step2Valid

  const handleSubmit = async () => {
    if (!step2Valid) return
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/property-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: form.price ? Number(form.price) : undefined,
          surface: form.surface ? Number(form.surface) : undefined,
          rooms: form.rooms ? Number(form.rooms) : undefined,
          bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
          bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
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

  return (
    <div className="min-h-screen bg-neutral-50 pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-neutral-900 mb-2">{t('title')}</h1>
          <p className="text-neutral-500">{t('subtitle')}</p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= s ? 'bg-brand-600 text-white' : 'bg-neutral-200 text-neutral-500'
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm ${step >= s ? 'text-neutral-900 font-medium' : 'text-neutral-400'}`}>
                {s === 1 ? t('step1') : t('step2')}
              </span>
              {s < 2 && <div className="w-12 h-px bg-neutral-200 mx-2" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm mb-6">{error}</div>
        )}

        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
          {step === 1 ? (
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
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => update('price', e.target.value)}
                    className="input-field"
                    placeholder="ex: 8500000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('surfaceLabel')}</label>
                  <input
                    type="number"
                    value={form.surface}
                    onChange={(e) => update('surface', e.target.value)}
                    className="input-field"
                    placeholder="ex: 120"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('roomsLabel')}</label>
                  <input type="number" value={form.rooms} onChange={(e) => update('rooms', e.target.value)} className="input-field" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('bedroomsLabel')}</label>
                  <input type="number" value={form.bedrooms} onChange={(e) => update('bedrooms', e.target.value)} className="input-field" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('bathroomsLabel')}</label>
                  <input type="number" value={form.bathrooms} onChange={(e) => update('bathrooms', e.target.value)} className="input-field" min="0" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('cityLabel')}</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                    className="input-field"
                    placeholder={t('cityPlaceholder')}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">{t('districtLabel')}</label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => update('district', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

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
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">{t('descriptionLabel')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                  placeholder={t('descriptionPlaceholder')}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-5 h-5 text-brand-600" />
                <h2 className="font-semibold text-neutral-900">{t('step2')}</h2>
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

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-neutral-100">
            {step === 1 ? (
              <Link href="/" className="px-4 py-2 text-neutral-500 hover:text-neutral-700 text-sm">
                Annuler
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 px-4 py-2 text-neutral-500 hover:text-neutral-700 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('previous')}
              </button>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!step1Valid}
                className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                {t('next')}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !step2Valid}
                className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Envoi...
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
