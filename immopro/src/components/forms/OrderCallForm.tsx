'use client'
// src/components/forms/OrderCallForm.tsx
import { useState } from 'react'
import { Phone, User, CheckCircle, Home } from 'lucide-react'
import Link from 'next/link'

interface Props {
  estateId: string
  estateTitle: string
}

export default function OrderCallForm({ estateId, estateTitle }: Props) {
  const [form, setForm] = useState({ name: '', whatsapp: '' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.whatsapp.trim()) {
      setError('Veuillez remplir tous les champs.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, estateId }),
      })
      if (!res.ok) throw new Error()
      setSubmitted(true)
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-4">
        <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-brand-500" />
        </div>
        <h3 className="font-semibold text-neutral-900 text-lg mb-2">
          Merci pour votre demande !
        </h3>
        <p className="text-neutral-500 text-sm mb-4">
          Notre agent vous contactera très bientôt sur WhatsApp.
        </p>
        <Link href="/" className="btn-secondary text-sm">
          <Home className="w-4 h-4" />
          Retour à l&apos;accueil
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-semibold text-neutral-900 mb-1">Demander un appel</h3>
      <p className="text-sm text-neutral-500">
        Laissez vos coordonnées, notre agent vous rappelle rapidement.
      </p>

      <div>
        <label className="text-xs font-medium text-neutral-600 mb-1.5 block">
          Votre prénom *
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Prénom"
            className="input-field pl-9"
            required
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-neutral-600 mb-1.5 block">
          WhatsApp *
        </label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="tel"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="+213 5XX XXX XXX"
            className="input-field pl-9"
            required
          />
        </div>
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Envoi...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            Confirmer ma demande
          </span>
        )}
      </button>
    </form>
  )
}
