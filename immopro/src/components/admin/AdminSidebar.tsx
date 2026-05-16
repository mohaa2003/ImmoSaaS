'use client'
// src/components/admin/AdminSidebar.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Building2, Tag, Users, UserCircle,
  Phone, MessageSquare, TrendingUp, ShieldCheck, Settings,
  Bell, DollarSign, ChevronRight, Menu, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const NAV_ITEMS = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
  { href: '/admin/estates', label: 'Biens immobiliers', icon: Building2 },
  { href: '/admin/categories', label: 'Catégories', icon: Tag },
  { href: '/admin/owners', label: 'Propriétaires', icon: UserCircle },
  { href: '/admin/clients', label: 'Clients', icon: Users },
  { href: '/admin/orders', label: 'Demandes d\'appel', icon: Phone, badge: true },
  { href: '/admin/demands', label: 'Demandes libres', icon: MessageSquare, badge: true },
  { href: '/admin/sales', label: 'Ventes & Locations', icon: DollarSign },
  { href: '/admin/stats', label: 'Statistiques', icon: TrendingUp },
  { href: '/admin/admins', label: 'Administrateurs', icon: ShieldCheck },
  { href: '/admin/types', label: 'Types & Attributs', icon: 'Tag' },
    { href: '/admin/notifications', label: 'Notifications', icon: 'Bell' },
    { href: '/admin/settings', label: 'Paramètres', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const isActive = (item: typeof NAV_ITEMS[0]) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden bg-white border border-neutral-200 rounded-lg p-2 shadow-sm"
        onClick={() => setOpen(!open)}
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-neutral-100 z-40 flex flex-col',
        'transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="p-5 border-b border-neutral-100">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IP</span>
            </div>
            <div>
              <div className="font-display font-bold text-neutral-900">ImmoPro</div>
              <div className="text-xs text-neutral-400">Admin Panel</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 overflow-y-auto space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                'sidebar-link',
                isActive(item) && 'active'
              )}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive(item) && <ChevronRight className="w-3.5 h-3.5 opacity-50" />}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-neutral-100">
          <Link href="/" className="sidebar-link text-xs text-neutral-400">
            ← Voir le site public
          </Link>
        </div>
      </aside>
    </>
  )
}
