'use client'
// src/components/forms/DemandSection.tsx
import { useState } from 'react'
import { MessageSquare, User, Phone, FileText, CheckCircle } from 'lucide-react'

export default function DemandSection() {
  const [form, setForm] = useState({ name: '', whatsapp: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.whatsapp || !form.description) {
      setError('Veuillez remplir tous les champs.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/demands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setSubmitted(true)
    } catch {
      setError('Erreur lors de l\'envoi. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-br from-brand-950 to-brand-800 py-20">
      <div className="container-main">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-2xl mb-4">
            <MessageSquare className="w-7 h-7 text-white" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
            Vous n&apos;avez pas trouvé ce que vous cherchez ?
          </h2>
          <p className="text-white/70 text-lg">
            Décrivez le bien que vous souhaitez. Nous vous contacterons dès qu&apos;un bien correspondant sera disponible.
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          {submitted ? (
            <div className="bg-white rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-brand-500" />
              </div>
              <h3 className="font-semibold text-neutral-900 text-xl mb-2">
                Demande envoyée avec succès !
              </h3>
              <p className="text-neutral-500">
                Nous avons bien reçu votre demande. Notre équipe vous contactera sur WhatsApp dès qu&apos;un bien correspondant sera disponible.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl space-y-4"
            >
              <div>
                <label className="text-sm font-medium text-neutral-700 mb-1.5 block">
                  Votre nom complet *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Votre nom"
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 mb-1.5 block">
                  Numéro WhatsApp *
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

              <div>
                <label className="text-sm font-medium text-neutral-700 mb-1.5 block">
                  Décrivez ce que vous recherchez *
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-neutral-400" />
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Ex: Appartement 3 pièces à Hydra, budget max 80 000 DA/mois, proche école..."
                    rows={4}
                    className="input-field pl-9 resize-none"
                    required
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Envoi en cours...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Envoyer ma demande
                  </span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
