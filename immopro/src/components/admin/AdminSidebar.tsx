'use client'
// src/components/admin/AdminSidebar.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  LayoutDashboard, Building2, Tag, Users, UserCircle,
  Phone, MessageSquare, TrendingUp, ShieldCheck, Settings,
  Bell, DollarSign, ChevronRight, Menu, X, FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { useTranslations } from 'next-intl'

const SUPER_ADMIN_ROUTES = ['/admin/admins', '/admin/settings']

export default function AdminSidebar() {
  const t = useTranslations('admin')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { data: session } = useSession()
  const role = (session?.user as any)?.role

  const NAV_ITEMS = [
    { href: '/admin', label: t('dashboard'), icon: LayoutDashboard, exact: true },
    { href: '/admin/estates', label: t('estates'), icon: Building2 },
    { href: '/admin/property-requests', label: t('propertyRequests'), icon: FileText, badge: true },
    { href: '/admin/categories', label: t('categories'), icon: Tag },
    { href: '/admin/owners', label: t('owners'), icon: UserCircle },
    { href: '/admin/clients', label: t('clients'), icon: Users },
    { href: '/admin/orders', label: t('orders'), icon: Phone, badge: true },
    { href: '/admin/demands', label: t('demands'), icon: MessageSquare, badge: true },
    { href: '/admin/sales', label: t('sales'), icon: DollarSign },
    { href: '/admin/stats', label: t('stats'), icon: TrendingUp },
    { href: '/admin/admins', label: t('admins'), icon: ShieldCheck, superAdmin: true },
    { href: '/admin/types', label: t('types'), icon: Tag },
    { href: '/admin/notifications', label: t('notifications'), icon: Bell },
    { href: '/admin/settings', label: t('settings'), icon: Settings, superAdmin: true },
  ]

  const filteredNav = role === 'SUPER_ADMIN'
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => !item.superAdmin)

  const isActive = (item: typeof NAV_ITEMS[0]) => {
    if (item.exact) return pathname === item.href
    return pathname.startsWith(item.href)
  }

  return (
    <>
      <button
        className="fixed top-4 left-4 z-50 lg:hidden bg-white border border-neutral-200 rounded-lg p-2 shadow-sm"
        onClick={() => setOpen(!open)}
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={cn(
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-neutral-100 z-40 flex flex-col',
        'transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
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

        <nav className="flex-1 p-3 overflow-y-auto space-y-0.5">
          {filteredNav.map((item) => (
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

        <div className="p-3 border-t border-neutral-100">
          <Link href="/" className="sidebar-link text-xs text-neutral-400">
            ← {t('viewSite')}
          </Link>
        </div>
      </aside>
    </>
  )
}
