'use client'
// src/components/admin/AdminTopBar.tsx
import { signOut } from 'next-auth/react'
import { Bell, LogOut, User, ExternalLink, Shield } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Session } from 'next-auth'

interface Props {
  session: Session
}

export default function AdminTopBar({ session }: Props) {
  const [unread, setUnread] = useState(0)
  const isPlatformAdmin = (session.user as any)?.role === 'PLATFORM_SUPER_ADMIN'

  useEffect(() => {
    fetch('/api/notifications?unread=true')
      .then((r) => r.json())
      .then((d) => setUnread(d.count || 0))
      .catch(() => {})
  }, [])

  return (
    <header className="h-16 bg-white border-b border-neutral-100 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="w-6 lg:hidden" />

      <div className="hidden lg:block">
        <p className="text-sm text-neutral-500">
          Bienvenue, <span className="font-medium text-neutral-900">{session.user?.name}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        {isPlatformAdmin && (
          <Link href="/platform" className="btn-ghost text-sm gap-1.5 hidden sm:flex">
            <Shield className="w-4 h-4" />
            Plateforme
          </Link>
        )}

        <Link href="/" target="_blank" className="btn-ghost text-sm gap-1.5 hidden sm:flex">
          <ExternalLink className="w-4 h-4" />
          Site public
        </Link>

        <Link href="/admin/notifications" className="relative btn-ghost p-2">
          <Bell className="w-5 h-5" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>

        <div className="relative group">
          <button className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-neutral-50 transition-colors">
            <div className="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-brand-600" />
            </div>
            <span className="text-sm font-medium text-neutral-700 hidden sm:block">
              {session.user?.name?.split(' ')[0]}
            </span>
          </button>
          <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-100 rounded-lg shadow-lg overflow-hidden z-50 min-w-[160px] hidden group-hover:block">
            <div className="px-4 py-2.5 text-xs text-neutral-400 border-b border-neutral-100">
              {session.user?.email}
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
