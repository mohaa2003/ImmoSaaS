'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { ChevronDown, MapPin, X } from 'lucide-react'
import { wilayas, type Wilaya } from '@/data/wilayas'

interface WilayaCommuneSelectProps {
  wilaya: string
  commune: string
  onWilayaChange: (value: string) => void
  onCommuneChange: (value: string) => void
  required?: boolean
  disabled?: boolean
  className?: string
}

export default function WilayaCommuneSelect({
  wilaya, commune, onWilayaChange, onCommuneChange,
  required, disabled, className = ''
}: WilayaCommuneSelectProps) {
  const [wilayaOpen, setWilayaOpen] = useState(false)
  const [communeOpen, setCommuneOpen] = useState(false)
  const [wilayaSearch, setWilayaSearch] = useState('')
  const [communeSearch, setCommuneSearch] = useState('')

  const wilayaRef = useRef<HTMLDivElement>(null)
  const communeRef = useRef<HTMLDivElement>(null)
  const wilayaInputRef = useRef<HTMLInputElement>(null)
  const communeInputRef = useRef<HTMLInputElement>(null)

  const selectedWilaya = useMemo(() => wilayas.find((w) => w.name === wilaya), [wilaya])

  const filteredWilayas = useMemo(() => {
    if (!wilayaSearch) return wilayas
    const q = wilayaSearch.toLowerCase()
    return wilayas.filter((w) => w.name.toLowerCase().includes(q) || w.code.includes(q))
  }, [wilayaSearch])

  const filteredCommunes = useMemo(() => {
    if (!selectedWilaya) return []
    if (!communeSearch) return selectedWilaya.communes
    const q = communeSearch.toLowerCase()
    return selectedWilaya.communes.filter((c) => c.toLowerCase().includes(q))
  }, [selectedWilaya, communeSearch])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wilayaRef.current && !wilayaRef.current.contains(e.target as Node)) setWilayaOpen(false)
      if (communeRef.current && !communeRef.current.contains(e.target as Node)) setCommuneOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleWilayaSelect = (w: Wilaya) => {
    onWilayaChange(w.name)
    onCommuneChange('')
    setWilayaOpen(false)
    setWilayaSearch('')
  }

  const handleCommuneSelect = (c: string) => {
    onCommuneChange(c)
    setCommuneOpen(false)
    setCommuneSearch('')
  }

  const clearWilaya = () => {
    onWilayaChange('')
    onCommuneChange('')
    setWilayaSearch('')
  }

  const clearCommune = () => {
    onCommuneChange('')
    setCommuneSearch('')
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${className}`}>
      {/* Wilaya */}
      <div ref={wilayaRef} className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Wilaya {required && '*'}
        </label>
        <div
          className={`input-field flex items-center gap-2 cursor-pointer ${disabled ? 'opacity-50' : ''}`}
          onClick={() => { if (!disabled) { setWilayaOpen(true); setWilayaSearch('') } }}
        >
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            ref={wilayaInputRef}
            type="text"
            value={wilayaOpen ? wilayaSearch : wilaya}
            onChange={(e) => setWilayaSearch(e.target.value)}
            onFocus={() => { if (!disabled) { setWilayaOpen(true); setWilayaSearch('') } }}
            placeholder="Sélectionner une wilaya..."
            className="flex-1 outline-none bg-transparent text-sm"
            readOnly={!wilayaOpen}
            disabled={disabled}
            required={required}
          />
          {wilaya && !wilayaOpen && (
            <button type="button" onClick={(e) => { e.stopPropagation(); clearWilaya() }} className="text-gray-400 hover:text-gray-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${wilayaOpen ? 'rotate-180' : ''}`} />
        </div>
        {wilayaOpen && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {filteredWilayas.length === 0 && (
              <div className="px-3 py-2 text-sm text-gray-400">Aucune wilaya trouvée</div>
            )}
            {filteredWilayas.map((w) => (
              <button
                key={w.code}
                type="button"
                onClick={() => handleWilayaSelect(w)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-green-50 flex items-center gap-2 ${
                  wilaya === w.name ? 'bg-green-50 text-green-700 font-medium' : 'text-gray-700'
                }`}
              >
                <span className="text-xs text-gray-400 w-6">{w.code}</span>
                {w.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Commune */}
      <div ref={communeRef} className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Commune {required && '*'}
        </label>
        <div
          className={`input-field flex items-center gap-2 cursor-pointer ${!wilaya || disabled ? 'opacity-50 pointer-events-none' : ''}`}
          onClick={() => { if (wilaya && !disabled) { setCommuneOpen(true); setCommuneSearch('') } }}
        >
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            ref={communeInputRef}
            type="text"
            value={communeOpen ? communeSearch : commune}
            onChange={(e) => setCommuneSearch(e.target.value)}
            onFocus={() => { if (wilaya && !disabled) { setCommuneOpen(true); setCommuneSearch('') } }}
            placeholder={wilaya ? 'Sélectionner une commune...' : 'Choisir d\'abord la wilaya'}
            className="flex-1 outline-none bg-transparent text-sm"
            readOnly={!communeOpen}
            disabled={!wilaya || disabled}
            required={required}
          />
          {commune && !communeOpen && (
            <button type="button" onClick={(e) => { e.stopPropagation(); clearCommune() }} className="text-gray-400 hover:text-gray-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${communeOpen ? 'rotate-180' : ''}`} />
        </div>
        {communeOpen && selectedWilaya && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {filteredCommunes.length === 0 && (
              <div className="px-3 py-2 text-sm text-gray-400">Aucune commune trouvée</div>
            )}
            {filteredCommunes.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleCommuneSelect(c)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-green-50 ${
                  commune === c ? 'bg-green-50 text-green-700 font-medium' : 'text-gray-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
