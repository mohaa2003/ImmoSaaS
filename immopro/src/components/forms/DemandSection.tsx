'use client'
// src/components/forms/DemandSection.tsx
import { useState } from 'react'
import { Send, CheckCircle, Loader2, Home, MapPin, Phone, MessageSquare } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function DemandSection() {
  const t = useTranslations('demand')
  const tc = useTranslations('common')
  const [form, setForm] = useState({ name: '', phone: '', type: 'achat', budget: '', location: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/demands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        setSuccess(true)
        setForm({ name: '', phone: '', type: 'achat', budget: '', location: '', description: '' })
      } else {
        setError(t('error'))
      }
    } catch {
      setError(t('error'))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="py-20 bg-gradient-to-br from-brand-50 to-gold-50">
        <div className="container-main max-w-2xl text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
          <h2 className="section-title mb-4">{t('successTitle')}</h2>
          <p className="text-neutral-600 mb-8">{t('successMessage')}</p>
          <button onClick={() => setSuccess(false)} className="btn-primary">
            {t('newDemand')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="py-20 bg-gradient-to-br from-brand-50 to-gold-50">
      <div className="container-main">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-brand-600 text-sm font-semibold uppercase tracking-widest mb-3 block">
              {t('title')}
            </span>
            <h2 className="section-title">{t('subtitle')}</h2>
            <p className="section-subtitle">{t('description')}</p>
          </div>

          <form onSubmit={handleSubmit} className="card p-8 space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">{tc('name')} *</label>
                <div className="relative">
                  <input type="text" required value={form.name}
                         onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                         className="input-field pl-10" placeholder={t('namePlaceholder')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">{tc('phone')} *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input type="tel" required value={form.phone}
                         onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                         className="input-field pl-10" placeholder="0XXX XX XX XX" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">{t('type')} *</label>
                <div className="relative">
                  <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <select value={form.type}
                          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                          className="input-field pl-10 appearance-none">
                    <option value="achat">{t('buyProperty')}</option>
                    <option value="location">{t('rentProperty')}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">{t('budget')}</label>
                <input type="text" value={form.budget}
                       onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                       className="input-field" placeholder={t('budgetPlaceholder')} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">{t('location')}</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input type="text" value={form.location}
                       onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                       className="input-field pl-10" placeholder={t('locationPlaceholder')} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">{t('message')}</label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-neutral-400" />
                <textarea value={form.description}
                          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                          className="input-field pl-10 min-h-[100px] resize-none" placeholder={t('messagePlaceholder')} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {loading ? tc('sending') : t('submit')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
