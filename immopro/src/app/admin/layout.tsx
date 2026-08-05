// src/app/admin/layout.tsx
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isAgencyUsable } from '@/lib/tenant'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminTopBar from '@/components/admin/AdminTopBar'
import { Toaster } from '@/components/ui/toaster'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')

  const agencyId = (session.user as any)?.agencyId as string | undefined
  if (agencyId) {
    const agency = await prisma.agency.findUnique({ where: { id: agencyId } })
    // Locked or expired-trial agencies are blocked from the admin panel.
    // (Full-page loads are already intercepted by middleware; this covers
    // client-side navigations within the admin section.)
    if (agency && !isAgencyUsable(agency)) redirect('/trial-expired')
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <AdminTopBar session={session} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
      <Toaster />
    </div>
  )
}
