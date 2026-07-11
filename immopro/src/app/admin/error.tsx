'use client'

import { useEffect } from 'react'
import { AlertCircle, RefreshCcw, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Admin error:', error)
  }, [error])

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
          <AlertCircle className="w-7 h-7 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">Erreur</h2>
        <p className="text-neutral-500 mb-6 text-sm">
          Une erreur est survenue lors du chargement de cette page.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="btn-primary px-5 py-2 rounded-lg flex items-center gap-2 text-sm"
          >
            <RefreshCcw className="w-4 h-4" />
            Réessayer
          </button>
          <Link
            href="/admin"
            className="px-5 py-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
