// src/middleware.ts — next-auth v4 with role-based access control + tenant header + trial gate
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { neon } from '@neondatabase/serverless'
import { extractSlugFromHost } from '@/lib/tenant-utils'

const SUPER_ADMIN_ONLY = ['/admin/admins', '/admin/settings']

const sql = neon(process.env.DATABASE_URL!)

function isProtectedPath(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/platform' ||
    pathname.startsWith('/platform/')
  )
}

function agencyUsable(row: { status: string; trialEndsAt: unknown }): boolean {
  if (row.status === 'LOCKED') return false
  if (row.status === 'ACTIVE') return true
  const trial = row.trialEndsAt ? new Date(row.trialEndsAt as string) : null
  return !!trial && new Date() < trial
}

export default withAuth(
  async function middleware(req) {
    // Tenant context for the downstream request (edge-safe, no DB).
    const slug = extractSlugFromHost(req.headers.get('host'))
    const requestHeaders = new Headers(req.headers)
    if (slug) requestHeaders.set('x-tenant-slug', slug)
    else requestHeaders.delete('x-tenant-slug')

    const role = req.nextauth.token?.role as string | undefined
    const agencyId = req.nextauth.token?.agencyId as string | undefined
    const pathname = req.nextUrl.pathname

    // Agency-level SUPER_ADMIN has full access. Agency ADMIN is blocked from
    // super-admin-only sections.
    if (role === 'ADMIN') {
      for (const route of SUPER_ADMIN_ONLY) {
        if (pathname === route || pathname.startsWith(route + '/')) {
          return NextResponse.redirect(new URL('/admin', req.url))
        }
      }
    }

    // Trial gate: locked or expired-trial agencies are blocked from /admin.
    // Full-page loads never reach the layout (streaming race), so this check
    // runs here, before any rendering. The admin layout keeps the same check
    // as a fallback for client-side navigations. Uses the Neon serverless
    // driver directly since Prisma's query engine cannot run in middleware.
    if (agencyId && pathname.startsWith('/admin')) {
      const rows = await sql`SELECT status, "trialEndsAt" FROM "agencies" WHERE id = ${agencyId}`
      if (rows[0] && !agencyUsable(rows[0] as { status: string; trialEndsAt: unknown })) {
        return NextResponse.redirect(new URL('/trial-expired', req.url))
      }
    }

    return NextResponse.next({ request: { headers: requestHeaders } })
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname
        if (!isProtectedPath(pathname)) return true
        if (!token) return false
        if (pathname === '/platform' || pathname.startsWith('/platform/')) {
          return token.role === 'PLATFORM_SUPER_ADMIN'
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
  runtime: 'nodejs',
}
