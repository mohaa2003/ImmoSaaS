// src/middleware.ts — next-auth v4 with role-based access control
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

const SUPER_ADMIN_ONLY = ['/admin/admins', '/admin/settings']

export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role as string | undefined
    const pathname = req.nextUrl.pathname

    if (role === 'ADMIN') {
      for (const route of SUPER_ADMIN_ONLY) {
        if (pathname === route || pathname.startsWith(route + '/')) {
          return NextResponse.redirect(new URL('/admin', req.url))
        }
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/admin/:path*'],
}
