'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, Eye, Check, X, Trash2, Phone, MapPin, DollarSign, MessageSquare, ExternalLink } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import AdminPagination from '@/components/admin/AdminPagination'

interface PropertyRequest {
  id: string
  title: string
  transaction: string
  price: number | null
  priceUnit: string | null
  city: string
  district: string | null
  address: string | null
  surface: number | null
  rooms: number | null
  bedrooms: number | null
  bathrooms: number | null
  description: string | null
  ownerName: string
  ownerPhone: string
  ownerWhatsapp: string | null
  ownerEmail: string | null
  status: string
  notes: string | null
  estateId: string | null
  estate?: { slug: string } | null
  createdAt: string
  category?: { nameFr: string } | null
}

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'En attente', color: 'bg-orange-100 text-orange-700' },
  { value: 'CONTACTED', label: 'Contacté', color: 'bg-blue-100 text-blue-700' },
  { value: 'ACCEPTED', label: 'Accepté', color: 'bg-green-100 text-green-700' },
  { value: 'REJECTED', label: 'Refusé', color: 'bg-red-100 text-red-700' },
]

const STATUS_FILTERS = [
  { value: '', label: 'Toutes' },
  ...STATUS_OPTIONS,
]

export default function AdminPropertyRequestsPage() {
  const { toast } = useToast()
  const [requests, setRequests] = useState<PropertyRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [detail, setDetail] = useState<PropertyRequest | null>(null)
  const [page, setPage] = useState(1)
  const pageSize = 9

  const load = useCallback(async () => {
    setLoading(true)
    const url = filter ? `/api/property-requests?status=${filter}` : '/api/property-requests'
    const res = await fetch(url)
    const data = await res.json()
    setRequests(data.requests || [])
    setLoading(false)
  }, [filter])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/property-requests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const data = await res.json()
      if (status === 'ACCEPTED' && data.estateId) {
        toast({ title: 'Annonce acceptée et ajoutée aux biens', variant: 'success' })
      } else {
        toast({ title: 'Statut mis à jour', variant: 'success' })
      }
      load()
      setDetail(data)
    } else {
      toast({ title: 'Erreur', variant: 'error' })
    }
  }

  const deleteRequest = async (id: string) => {
    if (!confirm('Supprimer cette demande ?')) return
    const res = await fetch(`/api/property-requests/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast({ title: 'Demande supprimée', variant: 'success' })
      setDetail(null)
      load()
    }
  }

  const fmt = (n: number | null, unit?: string | null) => {
    if (n == null) return 'À négocier'
    const formatted = n.toLocaleString('fr-DZ')
    const suffix = unit === 'M' ? ' M Cts' : unit === 'MD' ? ' MD Cts' : ' DA'
    return formatted + suffix
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Annonces déposées</h1>
        <p className="text-gray-500 text-sm mt-1">Demandes de dépôt d&apos;annonces reçues du public</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s.value}
            onClick={() => { setFilter(s.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
              filter === s.value
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">Aucune demande</div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.slice((page - 1) * pageSize, page * pageSize).map((r) => {
            const st = STATUS_OPTIONS.find((s) => s.value === r.status)
            return (
              <div
                key={r.id}
                className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setDetail(r)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{r.title}</h3>
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${st?.color || 'bg-gray-100 text-gray-600'}`}>
                      {st?.label || r.status}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {r.ownerName} — {r.ownerPhone}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {r.city}{r.district ? `, ${r.district}` : ''}
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                    {r.transaction === 'SALE' ? 'Vente' : 'Location'} — {fmt(r.price, r.priceUnit)}
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  {new Date(r.createdAt).toLocaleDateString('fr-DZ')}
                </p>
              </div>
            )
          })}
        </div>
        <AdminPagination
          page={Math.min(page, Math.max(1, Math.ceil(requests.length / pageSize)))}
          totalPages={Math.max(1, Math.ceil(requests.length / pageSize))}
          totalItems={requests.length}
          onPageChange={setPage}
        />
        </>
      )}

      {/* Detail modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-100">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">{detail.title}</h2>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${
                    STATUS_OPTIONS.find((s) => s.value === detail.status)?.color || 'bg-gray-100'
                  }`}>
                    {STATUS_OPTIONS.find((s) => s.value === detail.status)?.label}
                  </span>
                </div>
                <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">Type :</span> {detail.transaction === 'SALE' ? 'Vente' : 'Location'}</div>
                <div><span className="text-gray-500">Prix :</span> {fmt(detail.price, detail.priceUnit)}</div>
                <div><span className="text-gray-500">Ville :</span> {detail.city}</div>
                {detail.district && <div><span className="text-gray-500">Quartier :</span> {detail.district}</div>}
                {detail.surface && <div><span className="text-gray-500">Superficie :</span> {detail.surface} m²</div>}
                {detail.rooms && <div><span className="text-gray-500">Pièces :</span> {detail.rooms}</div>}
                {detail.bedrooms && <div><span className="text-gray-500">Chambres :</span> {detail.bedrooms}</div>}
                {detail.bathrooms && <div><span className="text-gray-500">SdB :</span> {detail.bathrooms}</div>}
                {detail.category && <div><span className="text-gray-500">Catégorie :</span> {detail.category.nameFr}</div>}
              </div>

              {detail.description && (
                <div className="text-sm">
                  <span className="text-gray-500">Description :</span>
                  <p className="mt-1 text-gray-700">{detail.description}</p>
                </div>
              )}

              <div className="border-t border-neutral-100 pt-4">
                <h3 className="font-semibold text-sm text-neutral-900 mb-2">Propriétaire</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-gray-500">Nom :</span> {detail.ownerName}</div>
                  <div><span className="text-gray-500">Tél :</span> {detail.ownerPhone}</div>
                  {detail.ownerWhatsapp && <div><span className="text-gray-500">WhatsApp :</span> {detail.ownerWhatsapp}</div>}
                  {detail.ownerEmail && <div><span className="text-gray-500">Email :</span> {detail.ownerEmail}</div>}
                </div>
              </div>

              {detail.address && (
                <div className="text-sm">
                  <span className="text-gray-500">Adresse :</span> {detail.address}
                </div>
              )}

              <div className="border-t border-neutral-100 pt-4 flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => updateStatus(detail.id, s.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                      detail.status === s.value
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {detail.estateId && detail.estate && (
                <a
                  href={`/estate/${detail.estate.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Voir l&apos;annonce sur le site
                </a>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => deleteRequest(detail.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
