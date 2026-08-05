'use client'

import { useEffect, useState } from 'react'
import { Loader2, Lock, Unlock, RefreshCw } from 'lucide-react'

interface Agency {
  id: string
  name: string
  slug: string
  status: 'PENDING' | 'ACTIVE' | 'LOCKED'
  trialEndsAt: string
  createdAt: string
  _count: {
    users: number
    estates: number
    orders: number
    demands: number
    sales: number
    propertyRequests: number
  }
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  LOCKED: 'bg-red-100 text-red-700',
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  PENDING: 'Essai',
  LOCKED: 'Suspendue',
}

export default function PlatformAgenciesPage() {
  const [agencies, setAgencies] = useState<Agency[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/platform/agencies')
      if (!res.ok) throw new Error('Erreur de chargement')
      const data = await res.json()
      setAgencies(Array.isArray(data) ? data : [])
    } catch (e) {
      setError('Impossible de charger les agences.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const setStatus = async (agency: Agency, status: string) => {
    setBusyId(agency.id)
    try {
      const res = await fetch(`/api/platform/agencies/${agency.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Erreur')
      await load()
    } catch {
      setError('Erreur lors de la mise à jour du statut.')
    } finally {
      setBusyId(null)
    }
  }

  const isTrialExpired = (agency: Agency) =>
    agency.status !== 'ACTIVE' && new Date(agency.trialEndsAt) < new Date()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">Agences</h1>
          <p className="text-sm text-neutral-500 mt-1">Activez et suspendez les agences de la plateforme.</p>
        </div>
        <button onClick={load} className="btn-ghost text-sm gap-1.5" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Agence</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Sous-domaine</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Statut</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Essai</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Activité</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Créée le</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {agencies.map((agency) => (
                  <tr key={agency.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-900">{agency.name}</p>
                      <p className="text-xs text-neutral-500">{agency._count.users} admin(s)</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-neutral-700">{agency.slug}.immoprodz.com</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[agency.status] || 'bg-neutral-100 text-neutral-700'}`}>
                        {STATUS_LABELS[agency.status] || agency.status}
                      </span>
                      {isTrialExpired(agency) && (
                        <span className="block text-[11px] text-red-500 mt-1">Essai expiré</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      {new Date(agency.trialEndsAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      <span className="inline-flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 bg-neutral-100 rounded-full text-xs">{agency._count.estates} biens</span>
                        <span className="px-2 py-0.5 bg-neutral-100 rounded-full text-xs">{agency._count.orders} commandes</span>
                        <span className="px-2 py-0.5 bg-neutral-100 rounded-full text-xs">{agency._count.propertyRequests} demandes</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      {new Date(agency.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3">
                      {busyId === agency.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-neutral-400" />
                      ) : agency.status === 'LOCKED' ? (
                        <button
                          onClick={() => setStatus(agency, 'ACTIVE')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors"
                        >
                          <Unlock className="w-3.5 h-3.5" /> Réactiver
                        </button>
                      ) : (
                        <button
                          onClick={() => setStatus(agency, 'LOCKED')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors"
                        >
                          <Lock className="w-3.5 h-3.5" /> Suspendre
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {agencies.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-neutral-400">Aucune agence</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
