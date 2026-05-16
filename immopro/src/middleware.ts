// src/middleware.ts — next-auth v4
export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/admin/:path*'],
}
