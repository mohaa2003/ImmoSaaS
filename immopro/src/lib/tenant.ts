// src/lib/tenant.ts — server-side tenant resolution + trial gate
import { headers } from 'next/headers'
import { cache } from 'react'
import type { Agency } from '@prisma/client'
import { prisma } from './prisma'
import { extractSlugFromHost } from './tenant-utils'
import { auth } from './auth'

export type TenantContext = {
  slug: string | null
  agency: Agency | null
}

// Resolves the current tenant from the request host (or the x-tenant-slug
// header set by the middleware). Cached per request via React cache().
export const getTenant = cache(async (): Promise<TenantContext> => {
  const h = headers()
  const slug = h.get('x-tenant-slug') || extractSlugFromHost(h.get('host'))

  if (!slug) return { slug: null, agency: null }

  const agency = await prisma.agency.findUnique({ where: { slug } })
  return { slug, agency }
})

// Resolves the id of the agency hosting the current request (from the
// x-tenant-slug header set by the middleware). Null when no tenant host.
export const getTenantAgencyId = cache(async (): Promise<string | null> => {
  const { agency } = await getTenant()
  return agency?.id ?? null
})

// Agency id for data-scoping API routes and pages. Prefers the authenticated
// session (admin dashboard on any host), falls back to the request tenant
// header (public portal on an agency subdomain).
export const resolveAgencyId = cache(async (): Promise<string | null> => {
  const session = await auth()
  const agencyId = (session?.user as { agencyId?: string } | null)?.agencyId
  if (agencyId) return agencyId
  return getTenantAgencyId()
})

// Trial gate: ACTIVE agencies are always usable. PENDING agencies are usable
// during the 14-day trial window. LOCKED agencies are never usable.
export function isAgencyUsable(agency: Pick<Agency, 'status' | 'trialEndsAt'>): boolean {
  if (agency.status === 'LOCKED') return false
  if (agency.status === 'ACTIVE') return true
  return new Date() < agency.trialEndsAt
}

export function isAgencyTrial(agency: Pick<Agency, 'status'>): boolean {
  return agency.status !== 'ACTIVE'
}
