// src/lib/tenant-utils.ts — edge-safe pure helpers (no node/server deps)
// Shared by middleware (edge) and server helpers.

export const APP_DOMAINS = ['immoprodz.com']

// Extract the tenant slug from a Host header.
// - {slug}.localhost:3000 -> "slug"        (local dev)
// - localhost:3000         -> null         (local apex)
// - {slug}.immoprodz.com   -> "slug"
// - www.immoprodz.com      -> null         (apex marketing)
// - immoprodz.com          -> null         (apex marketing)
// - anything else          -> null
export function extractSlugFromHost(host: string | null | undefined): string | null {
  if (!host) return null
  let h = host.replace(/:\d+$/, '').toLowerCase()

  if (h === 'localhost') return null
  if (h.endsWith('.localhost')) {
    const prefix = h.slice(0, -'.localhost'.length)
    return prefix || null
  }

  for (const domain of APP_DOMAINS) {
    if (h === domain) return null
    if (h.endsWith('.' + domain)) {
      const slug = h.slice(0, -(domain.length + 1))
      return slug && slug !== 'www' ? slug : null
    }
  }

  return null
}
