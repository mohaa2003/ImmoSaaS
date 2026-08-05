# PROJECT_MAP.md — ImmoPro

## [TECH_STACK]

| Layer | Technology | Version | Status |
|-------|-----------|---------|--------|
| Frontend Framework | Next.js (App Router) | 14.2.5 | Stable |
| UI Library | React | 18.3.1 | Stable |
| Styling | Tailwind CSS | 3.4.6 | Stable |
| ORM | Prisma | 5.22.0 | Stable |
| Database | PostgreSQL | — | Via Neon (free tier) |
| Authentication | NextAuth.js (Auth.js v4) | 4.24.7 | Stable |
| i18n | next-intl | 3.15.3 | ✅ Integrated (FR/AR/EN) |
| State Management | Zustand + React Query | 4.5.4 / 5.45.0 | Installed |
| Forms | react-hook-form + Zod | 7.52.1 / 3.23.8 | Installed |
| Charts | Recharts | 2.12.7 | Installed |
| Animation | Framer Motion | 11.3.2 | Installed |
| Email | Nodemailer + Resend | 6.9.14 | Installed |
| Image Upload | Cloudinary | — | Via .env |
| UI Components | Radix UI (dialog, dropdown, select, tabs, toast, tooltip) | Various | Installed |
| Icons | Lucide React | 0.400.0 | Installed |
| Hosting (Frontend) | Vercel | — | — |
| Hosting (DB) | Neon | — | Free tier |

## [SYSTEM_FLOW]

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (Public)                          │
│                                                              │
│  / (Home) ──► Navbar ──► Hero ──► EstatesSection ──► Footer  │
│                 │              │          │                   │
│                 │              │     ┌────┴────┐              │
│                 │              │     │ Filters  │              │
│                 │              │     │ Category │              │
│                 │              │     │ Type     │              │
│                 │              │     │ Price    │              │
│                 │              │     │ Location │              │
│                 │              │     └────┬────┘              │
│                 │              │          │                   │
│                 │              │     Estate Cards ──► /estate/[slug] │
│                 │              │          │                   │
│                 │         DemandSection (Didn't find?)       │
│                 │              │                              │
│           AboutSection    TestimonialsSection                │
│                                                              │
│  /estate/[slug] ──► Detail + Gallery + OrderCallForm         │
│                      + Attributes grouped by TypeCategory     │
│                      + Similar Estates                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     API LAYER (Next.js Routes)               │
│                                                              │
│  /api/auth/[...nextauth] ──► NextAuth (JWT/Credentials)      │
│  /api/estates ──► GET (list+filter), POST (create)          │
│  /api/estates/[id] ──► GET, PUT, DELETE                      │
│  /api/categories ──► CRUD                                    │
│  /api/owners ──► CRUD                                        │
│  /api/clients ──► CRUD                                       │
│  /api/orders ──► CRUD                                        │
│  /api/demands ──► CRUD                                       │
│  /api/sales ──► CRUD                                         │
│  /api/admins ──► CRUD                                        │
│  /api/notifications ──► CRUD + markRead                      │
│  /api/settings ──► GET/PUT (SiteSettings upsert)             │
│  /api/testimonials ──► GET (active testimonials)             │
│  /api/stats ──► GET aggregates                               │
│  /api/upload ──► POST (Cloudinary, auth required)              │
│  /api/upload/public ──► POST (Cloudinary, no auth, 8MB limit)  │
│  /api/property-requests ──► GET (admin), POST (public)       │
│  /api/property-requests/[id] ──► PATCH, DELETE (admin)       │
│  /api/types/* ──► CRUD (equipment, functionality, nearby,    │
│                       legal, property, subcategories)          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     ADMIN PANEL                              │
│                                                              │
│  /admin ──► Dashboard (stats, charts, recent activity)       │
│  /admin/estates ──► Estate management (list, create, edit)   │
│  /admin/categories ──► Category CRUD                         │
│  /admin/owners ──► Owner CRUD                                │
│  /admin/clients ──► Client CRUD                              │
│  /admin/orders ──► Call order management                     │
│  /admin/demands ──► Demand management                        │
│  /admin/sales ──► Sales recording + commission               │
│  /admin/stats ──► Analytics (weekly/monthly/yearly)          │
│  /admin/admins ──► Admin user management                     │
│  /admin/notifications ──► Notification center                │
│  /admin/property-requests ──► Submitted listings management  │
│  /admin/settings ──► Agency settings (API-backed)            │
│  /admin/types ──► Dynamic attribute type management          │
└─────────────────────────────────────────────────────────────┘
```

## [ARCHITECTURE]

```
immopro/
├── prisma/
│   ├── schema.prisma          # 24 models, trilingual, dynamic attributes with TypeCategory + TypeSubCategory grouping
│   └── seed.ts                # Seed data (admin, categories, types, testimonials)
│
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── page.tsx           # Homepage (SSR)
│   │   ├── layout.tsx         # Root layout (fonts, metadata, I18nProvider)
│   │   ├── globals.css        # Tailwind + custom styles
│   │   ├── auth/signin/       # Admin login
│   │   ├── deposer/           # Public property submission (3-step form)
│   │   ├── estate/[slug]/     # Estate detail (SSR, commune-level location)
│   │   ├── admin/             # Admin panel (15 sections)
│   │   └── api/               # 17 API route groups
│   │
│   ├── components/
│   │   ├── layout/            # Navbar, Hero, About, Testimonials, Footer, LocaleSync, Providers
│   │   ├── estate/            # EstateCard, EstatesSection, EstateGallery (lightbox+video)
│   │   ├── forms/             # DemandSection, OrderCallForm
│   │   ├── ui/                # WilayaCommuneSelect, toast, toaster
│   │   └── admin/             # AdminSidebar, TopBar, EstateForm, Charts
│   │
│   ├── data/
│   │   └── wilayas.ts         # 58 wilayas + 1541 communes (parsed from CSV)
│   │
│   ├── lib/
│   │   ├── auth.ts            # NextAuth config (JWT + Credentials)
│   │   ├── prisma.ts          # Prisma singleton
│   │   ├── email.ts           # Nodemailer + Resend
│   │   └── utils.ts           # cn(), formatPrice(), slugify(), etc.
│   │
│   ├── i18n/
│   │   ├── provider.tsx       # Client-side I18nProvider (cookie-based locale)
│   │   ├── request.ts         # next-intl server config
│   │   └── locales/           # fr/, en/, ar/ — all keys complete
│   │
│   ├── types/index.ts         # TypeScript interfaces (aligned with Prisma)
│   └── middleware.ts          # Auth + RBAC protection for /admin/*
│
└── PROJECT_MAP.md             # This file
```

## [COMPLETED_TASKS]

### M1 — Critical Bug Fixes ✅
| Task | File | Status |
|------|------|--------|
| AdminSidebar icon bug (`'Tag'` → `Tag`, `'Bell'` → `Bell`) | `AdminSidebar.tsx` | ✅ Done |
| Type inconsistencies (`transactionType`→`transaction`, `isFeatured`→`featured`, `firstName/lastName`→`name`) | `types/index.ts` | ✅ Done |
| `estate.isFeatured` → `estate.featured` | `EstateCard.tsx` | ✅ Done |
| `estate.transactionType` → `estate.transaction` | `EstateCard.tsx` | ✅ Done |
| `estate.equipment` → `estate.equipments`, `estate.nearby` → `estate.nearbyPlaces` | `EstateForm.tsx` | ✅ Done |
| Edit estate page verified existing | `admin/estates/[id]/edit/page.tsx` | ✅ Verified |

### M2 — API & Functional ✅
| Task | File | Status |
|------|------|--------|
| Settings API (GET/PUT with upsert) | `api/settings/route.ts` | ✅ Created |
| Settings page rewritten (API load/save) | `admin/settings/page.tsx` | ✅ Rewritten |
| `email.ts` fixed: uses `to` parameter | `lib/email.ts` | ✅ Fixed |
| Added `sendNewSaleNotification()` + `sendOrderConfirmation()` | `lib/email.ts` | ✅ Added |
| Testimonials API endpoint | `api/testimonials/route.ts` | ✅ Created |

### M3 — i18n Integration ✅
| Task | File | Status |
|------|------|--------|
| I18nProvider (cookie-based locale) | `i18n/provider.tsx` | ✅ Created |
| LocaleSync (html lang/dir attributes) | `components/layout/LocaleSync.tsx` | ✅ Created |
| Root layout wraps with I18nProvider | `app/layout.tsx` | ✅ Updated |
| Navbar: `useTranslations`, locale dispatch | `Navbar.tsx` | ✅ Updated |
| HeroSection: `useTranslations` | `HeroSection.tsx` | ✅ Updated |
| AboutSection: `useTranslations` | `AboutSection.tsx` | ✅ Updated |
| TestimonialsSection: API fetch + locale text | `TestimonialsSection.tsx` | ✅ Updated |
| Footer: `useTranslations` | `Footer.tsx` | ✅ Updated |
| EstatesSection: `useTranslations` (filters, sort, tabs) | `EstatesSection.tsx` | ✅ Updated |
| EstateCard: `useTranslations` (status, labels, dates) | `EstateCard.tsx` | ✅ Updated |
| DemandSection: `useTranslations` | `DemandSection.tsx` | ✅ Updated |
| OrderCallForm: `useTranslations` | `OrderCallForm.tsx` | ✅ Updated |
| AdminSidebar: `useTranslations` | `AdminSidebar.tsx` | ✅ Updated |
| FR translations: all keys complete (166+ keys) | `locales/fr/index.ts` | ✅ Complete |
| EN translations: all keys complete (166+ keys) | `locales/en/index.ts` | ✅ Complete |
| AR translations: all keys complete (166+ keys) | `locales/ar/index.ts` | ✅ Complete |
| I18n key fixes (common.home/properties/about/contact, demand.description/location/message/submit) | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Fixed |
| timeZone="Africa/Algiers" added to I18nProvider | `i18n/provider.tsx` | ✅ Fixed |
| package-lock.json regenerated | `package-lock.json` | ✅ Regenerated |

### Build Verification ✅
- `npm run build`: ✅ Compiled + type-checked successfully (37/37 pages)
- No i18n errors (all MISSING_MESSAGE and ENVIRONMENT_FALLBACK resolved)
- DB errors during SSG are expected locally (Neon unreachable from local machine)
- Empty `@types/d3-*` dirs cleaned (caused false type errors)
- Deployed to Vercel with Neon DB ✅

### Bug Fix — Toast SSR ✅
| Task | File | Status |
|------|------|--------|
| `'use client'` must be first statement (comments before it break the directive) | `hooks/use-toast.ts` | ✅ Fixed |
| Duplicate `'use client'` removed | `components/ui/toaster.tsx` | ✅ Fixed |

### Bug Fix — AdminLayout crash (SessionProvider missing) ✅
| Task | File | Status |
|------|------|--------|
| `AdminSidebar` uses `useSession()` but no `SessionProvider` in tree | `components/layout/Providers.tsx` | ✅ Created |
| Root layout wraps children with `<Providers>` | `app/layout.tsx` | ✅ Updated |

### M4 — Role-Based Access Control ✅
| Task | File | Status |
|------|------|--------|
| Custom middleware with SUPER_ADMIN route protection | `middleware.ts` | ✅ Created |
| AdminSidebar filters SUPER_ADMIN links for ADMIN role | `AdminSidebar.tsx` | ✅ Updated |
| Settings PUT endpoint requires SUPER_ADMIN role | `api/settings/route.ts` | ✅ Updated |
| Admins API already has SUPER_ADMIN checks | `api/admins/route.ts` | ✅ Already done |

RBAC Rules:
- **SUPER_ADMIN**: Full access (dashboard, estates, categories, owners, clients, orders, demands, sales, stats, admins, types, notifications, settings)
- **ADMIN**: Access to everything EXCEPT `/admin/admins` and `/admin/settings` (hidden from sidebar + middleware redirect)

### M6 — Polish & UX ✅
| Task | File | Status |
|------|------|--------|
| Toast system (Radix UI + custom hook) | `components/ui/toast.tsx`, `hooks/use-toast.ts`, `components/ui/toaster.tsx` | ✅ Created |
| Toaster added to admin layout | `app/admin/layout.tsx` | ✅ Updated |
| Toast on categories CRUD | `admin/categories/page.tsx` | ✅ Added |
| Toast on owners CRUD | `admin/owners/page.tsx` | ✅ Added |
| Toast on clients CRUD | `admin/clients/page.tsx` | ✅ Added |
| Toast on settings save | `admin/settings/page.tsx` | ✅ Added |
| Sample owners + clients + 6 estates in seed | `prisma/seed.ts` | ✅ Added |
| Global error boundary | `app/error.tsx` | ✅ Created |
| Admin error boundary | `app/admin/error.tsx` | ✅ Created |
| Home page loading skeleton | `app/loading.tsx` | ✅ Created |
| Admin page loading skeleton | `app/admin/loading.tsx` | ✅ Created |
| Estate detail loading skeleton | `app/estate/[slug]/loading.tsx` | ✅ Created |

### Property Request Feature (Public Submission) ✅
| Task | File | Status |
|------|------|--------|
| PropertyRequest model + PropertyRequestStatus enum | `prisma/schema.prisma` | ✅ Created |
| Category relation added to PropertyRequest | `prisma/schema.prisma` | ✅ Added |
| POST (public) + GET (admin) API | `api/property-requests/route.ts` | ✅ Created |
| PATCH (status/notes) + DELETE (admin) API | `api/property-requests/[id]/route.ts` | ✅ Created |
| sendPropertyRequestNotification() email function | `lib/email.ts` | ✅ Created |
| Public 2-step submission form at /deposer | `app/deposer/page.tsx` | ✅ Created |
| Admin management page at /admin/property-requests | `admin/property-requests/page.tsx` | ✅ Created |
| "Déposez votre annonce" link in Navbar | `Navbar.tsx` | ✅ Added |
| Property requests nav item in AdminSidebar | `AdminSidebar.tsx` | ✅ Added |
| i18n keys: nav.sellProperty | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Added |
| i18n keys: admin.propertyRequests | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Added |
| i18n keys: propertyRequest.* (38 keys) | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Added |
| Category names resolved by locale in deposer | `app/deposer/page.tsx` | ✅ Added |

### Property Request → Estate Auto-Creation ✅
| Task | File | Status |
|------|------|--------|
| `estateId` + `estate` relation on PropertyRequest | `prisma/schema.prisma` | ✅ Added |
| `propertyRequests` reverse relation on Estate | `prisma/schema.prisma` | ✅ Added |
| PATCH ACCEPTED: create Estate + find/create Owner | `api/property-requests/[id]/route.ts` | ✅ Implemented |
| PATCH ACCEPTED: idempotent (skips if already accepted) | `api/property-requests/[id]/route.ts` | ✅ Implemented |
| DELETE does NOT delete the created estate | `api/property-requests/[id]/route.ts` | ✅ Safe (no cascade) |
| Admin detail modal: "Voir l'annonce" link when accepted | `admin/property-requests/page.tsx` | ✅ Added |
| GET endpoint includes `estate: { slug }` | `api/property-requests/route.ts` | ✅ Added |
| Toast: "Annonce acceptée et ajoutée aux biens" | `admin/property-requests/page.tsx` | ✅ Added |

### Estate Gallery + Video + Location ✅
| Task | File | Status |
|------|------|--------|
| `locationUrl String?` + `videoUrl String?` on Estate | `prisma/schema.prisma` | ✅ Added |
| `locationUrl String?` on PropertyRequest | `prisma/schema.prisma` | ✅ Added |
| `locationUrl` + `videoUrl` in EstateWithRelations type | `types/index.ts` | ✅ Added |
| Admin form: location URL + video URL fields | `EstateForm.tsx` | ✅ Added |
| API POST: accept `locationUrl` + `videoUrl` | `api/estates/route.ts` | ✅ Added |
| API PATCH: accept `locationUrl` + `videoUrl` | `api/estates/[id]/route.ts` | ✅ Added |
| Property request: pass `locationUrl` on estate creation | `api/property-requests/[id]/route.ts` | ✅ Added |
| Deposer form: optional location URL field | `app/deposer/page.tsx` | ✅ Added |
| i18n: `locationUrlLabel`/`locationUrlPlaceholder` (FR/EN/AR) | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Added |
| NEW: `EstateGallery.tsx` — grid + lightbox + video embed + prev/next | `components/estate/EstateGallery.tsx` | ✅ Created |
| Detail page: EstateGallery replaces static grid | `app/estate/[slug]/page.tsx` | ✅ Updated |
| Detail page: Location section (Google Maps link + directions) | `app/estate/[slug]/page.tsx` | ✅ Added |

### Wilaya/Commune Dropdowns + Location Privacy ✅
| Task | File | Status |
|------|------|--------|
| `data/wilayas.ts` — 58 wilayas + 1541 communes from CSV | `src/data/wilayas.ts` | ✅ Created |
| `WilayaCommuneSelect` component (searchable, two-level) | `src/components/ui/WilayaCommuneSelect.tsx` | ✅ Created |
| Admin EstateForm: city input → WilayaCommuneSelect | `EstateForm.tsx` | ✅ Updated |
| `district` field added to estate create/update schemas | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Added |
| Deposer form: city input → WilayaCommuneSelect | `app/deposer/page.tsx` | ✅ Updated |
| Location privacy: public page shows commune-level link | `app/estate/[slug]/page.tsx` | ✅ Updated |
| Location privacy: exact `locationUrl` only in admin | `app/estate/[slug]/page.tsx` | ✅ Implemented |

### Expanded Public Submission Form ✅
| Task | File | Status |
|------|------|--------|
| `data Json?` field on PropertyRequest | `prisma/schema.prisma` | ✅ Added |
| Public upload endpoint `/api/upload/public` (8MB, 10 files, image-only) | `api/upload/public/route.ts` | ✅ Created |
| Deposer: 3-step form (details, media+properties, contact) | `app/deposer/page.tsx` | ✅ Rewritten |
| Deposer: image upload with preview + remove | `app/deposer/page.tsx` | ✅ Added |
| Deposer: video URL field | `app/deposer/page.tsx` | ✅ Added |
| Deposer: property type chip selection | `app/deposer/page.tsx` | ✅ Added |
| API POST: accept `locationUrl` + `data` in property request | `api/property-requests/route.ts` | ✅ Added |
| Estate auto-creation: transfer images/video/properties from `data` | `api/property-requests/[id]/route.ts` | ✅ Implemented |
| i18n: 12 new keys (step2Media, step3Contact, images, video, cancel, sending) | `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Added |

### Owner Privacy + Admin Form Fields + Property Values ✅
| Task | File | Status |
|------|------|--------|
| Remove owner section from public estate detail page | `app/estate/[slug]/page.tsx` | ✅ Done |
| Add bedrooms/bathrooms fields to admin form | `components/admin/EstateForm.tsx` | ✅ Done |
| Add bedrooms/bathrooms to POST/PATCH API schemas | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Done |
| Properties with value inputs (chip + text) in admin form | `components/admin/EstateForm.tsx` | ✅ Done |
| `propertyValues: Record<string, string>` in API schemas | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Done |
| Property values in property request transfer | `api/property-requests/[id]/route.ts` | ✅ Done |
| Label "Type de bien" → "Propriétés de bien" (admin + i18n) | `EstateForm.tsx`, `locales/fr/`, `locales/en/`, `locales/ar/` | ✅ Done |

### Dynamic Type Categories Management ✅
| Task | File | Status |
|------|------|--------|
| `TypeCategory` model with `isSystem` flag for "Autre" protection | `prisma/schema.prisma` | ✅ Created |
| `categoryId` FK on all 5 type tables (nullable, SetNull on delete) | `prisma/schema.prisma` | ✅ Added |
| Seeded 6 default categories (Propriétés de bien, Équipements, Fonctionnalités, Installations proches, Documents légaux, Autre) | DB via seed script | ✅ Seeded |
| CRUD API for TypeCategory | `api/types/categories/route.ts`, `api/types/categories/[id]/route.ts` | ✅ Created |
| DELETE category reassigns items to "Autre" | `api/types/categories/[id]/route.ts` | ✅ Implemented |
| PATCH on all 5 type `[id]` endpoints for category reassignment | `api/types/*/[id]/route.ts` | ✅ Added |
| POST on all 5 type endpoints accepts `categoryId` | `api/types/*/route.ts` | ✅ Added |
| Types page: full rewrite with dynamic categories, add/delete, move between categories, confirmation dialogs | `admin/types/page.tsx` | ✅ Rewritten |
| Property values in deposer form (chip + text input) | `app/deposer/page.tsx` | ✅ Done |

### PropertyType ↔ Estate Category Association + Inline Edit ✅
| Task | File | Status |
|------|------|--------|
| `PropertyTypeCategory` join table (`@@unique([propertyTypeId, categoryId])`) | `prisma/schema.prisma` | ✅ Created |
| `estateCategories` relation on PropertyType, `propertyTypeCategories` on Category | `prisma/schema.prisma` | ✅ Added |
| Default PropertyTypeCategory associations seeded (Chambres→6 cats, Surface→all, etc.) | `prisma/seed.ts` | ✅ Seeded |
| PropertyType GET includes `estateCategories` | `api/types/property/route.ts` | ✅ Added |
| PropertyType POST accepts `categoryIds` | `api/types/property/route.ts` | ✅ Added |
| PropertyType PATCH syncs `categoryIds` via deleteMany+createMany | `api/types/property/[id]/route.ts` | ✅ Added |
| `@@unique([nameFr])` on PropertyType + seed deduplication | `prisma/schema.prisma`, `prisma/seed.ts` | ✅ Added |
| `valueType` field (`text`/`number`/`date`) on PropertyType | `prisma/schema.prisma` | ✅ Added |
| Admin form filters PropertyTypes by selected estate category | `components/admin/EstateForm.tsx` | ✅ Done |
| Deposer form filters PropertyTypes by selected estate category | `app/deposer/page.tsx` | ✅ Done |
| "Sélectionnez d'abord une catégorie" prompt when none selected | `EstateForm.tsx`, `app/deposer/page.tsx` | ✅ Added |
| Category filtering escape hatch removed (previously showed unassigned types) | `components/admin/EstateForm.tsx` | ✅ Fixed |
| Remove move option for PropertyType; keep edit/delete/category toggles only | `admin/types/page.tsx` | ✅ Done |
| Fix "Ajouter un attribut" bug (API POST conflated categoryId with categoryIds) | `api/types/property/route.ts` | ✅ Fixed |
| Error display on add form + P2002 Prisma error handling | `admin/types/page.tsx`, `api/types/property/route.ts` | ✅ Added |
| Inline edit for PropertyType: name, valueType, estate category checkboxes | `admin/types/page.tsx` | ✅ Done |
| Public estate detail: show property key-value grid (e.g. "Chambres: 3") | `app/estate/[slug]/page.tsx` | ✅ Done |
| **FIX: categories GET includes `estateCategories` on properties (checkbox persistence)** | `api/types/categories/route.ts` | ✅ Fixed |

### Superficie Label + "À négocier" + Price Units + Single Image Gallery ✅
| Task | File | Status |
|------|------|--------|
| "Surface" → "Superficie" in all UI labels (FR) | `locales/fr/`, `EstateForm.tsx`, `estate/[slug]/page.tsx`, `admin/property-requests/page.tsx` | ✅ Done |
| "Surface" → "Area" in seed PropertyType + English labels | `prisma/seed.ts`, `locales/en/` | ✅ Done |
| `price` made nullable (`Decimal?`) in Estate model | `prisma/schema.prisma` | ✅ Done |
| `priceUnit` field (`DA`/`M`/`MD`) added to Estate + PropertyRequest | `prisma/schema.prisma` | ✅ Added |
| DB schema pushed (nullable price + priceUnit) | Neon DB | ✅ Pushed |
| `convertToDa()` / `convertFromDa()` helpers | `lib/utils.ts` | ✅ Created |
| `formatPrice()` updated: handles null → "À négocier", unit suffix | `lib/utils.ts` | ✅ Updated |
| Estate POST schema: price optional + nullable, priceUnit enum | `api/estates/route.ts` | ✅ Updated |
| Estate PATCH schema: price optional + nullable, priceUnit enum | `api/estates/[id]/route.ts` | ✅ Updated |
| Estate POST/PATCH: convert price to DA before storing | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Implemented |
| Property requests POST: accept priceUnit | `api/property-requests/route.ts` | ✅ Added |
| Property request → estate creation: pass priceUnit, nullable price | `api/property-requests/[id]/route.ts` | ✅ Updated |
| Admin form: "À négocier" checkbox + price unit dropdown (DA/M/MD) | `components/admin/EstateForm.tsx` | ✅ Added |
| Deposer form: "À négocier" checkbox + price unit dropdown | `app/deposer/page.tsx` | ✅ Added |
| EstateCard: null price → "À négocier", unit display | `components/estate/EstateCard.tsx` | ✅ Updated |
| Estate detail page: null price → "À négocier", unit display | `app/estate/[slug]/page.tsx` | ✅ Updated |
| AdminEstatesClient: nullable price, unit display | `components/admin/AdminEstatesClient.tsx` | ✅ Updated |
| Admin property-requests: nullable price + unit in fmt() | `admin/property-requests/page.tsx` | ✅ Updated |
| Admin sales: nullable price in Estate interface | `admin/sales/page.tsx` | ✅ Updated |
| Type interfaces: `price: number | null`, `priceUnit?: string` | `types/index.ts` | ✅ Added |
| Serializations: null-safe price + priceUnit in admin pages | `admin/estates/page.tsx`, `admin/estates/[id]/edit/page.tsx` | ✅ Updated |
| EstateGallery: single image spans full width (no 2-col grid) | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| i18n: FR "À négocier", EN "Negotiable", AR "قابل للتفاوض" in formatPrice | `lib/utils.ts` | ✅ Integrated |

### Bug Fixes — Duplicate Types + Price Overflow ✅
| Task | File | Status |
|------|------|--------|
| `@@unique([nameFr])` on EquipmentType, FunctionalityType, NearbyType, LegalPaperType | `prisma/schema.prisma` | ✅ Added |
| `@@unique([estateId, equipmentTypeId])` on EstateEquipment | `prisma/schema.prisma` | ✅ Added |
| `@@unique([estateId, functionalityTypeId])` on EstateFunctionality | `prisma/schema.prisma` | ✅ Added |
| `@@unique([estateId, nearbyTypeId])` on EstateNearby | `prisma/schema.prisma` | ✅ Added |
| `@@unique([estateId, legalPaperTypeId])` on EstateLegalPaper | `prisma/schema.prisma` | ✅ Added |
| Clean existing duplicate records from DB via raw SQL | `scripts/dedup-types.sql` | ✅ Executed |
| Seed: bare `.create().catch()` → `upsert()` for all 4 type models | `prisma/seed.ts` | ✅ Fixed |
| Seed: bare `.create().catch()` → `upsert()` for all 3 junction tables | `prisma/seed.ts` | ✅ Fixed |
| Price Decimal precision: `(12, 2)` → `(15, 2)` (max ~999B DA) | `prisma/schema.prisma` | ✅ Increased |
| Frontend: `max` attribute on price inputs based on unit (MD≤99999, M≤99999999) | `EstateForm.tsx`, `deposer/page.tsx` | ✅ Added |
| Backend: Zod `.refine()` max validation on estate POST/PATCH schemas | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Added |
| Backend: negative price check on property request POST | `api/property-requests/route.ts` | ✅ Added |

### Bug Fixes — Double Conversion + Price Display ✅
| Task | File | Status |
|------|------|--------|
| Remove double price conversion: frontend already calls `convertToDa()` | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Removed |
| Remove broken Zod `.refine()` (validated DA value against raw unit limits) | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Removed |
| Remove unused `convertToDa` imports from API routes | `api/estates/route.ts`, `api/estates/[id]/route.ts` | ✅ Removed |
| EstateForm: init price with `convertFromDa()` so edit shows value in stored unit | `components/admin/EstateForm.tsx` | ✅ Fixed |
| EstateForm: unit dropdown converts price on change (old→DA→new) | `components/admin/EstateForm.tsx` | ✅ Added |
| Deposer form: unit dropdown converts price on change | `app/deposer/page.tsx` | ✅ Added |
| `formatPrice()`: auto-detect best unit (≥10M DA→MD, ≥10K DA→M, else DA) | `lib/utils.ts` | ✅ Updated |
| EstateCard: public display uses auto-detection (no explicit priceUnit) | `components/estate/EstateCard.tsx` | ✅ Updated |
| Estate detail: public display uses auto-detection (no explicit priceUnit) | `app/estate/[slug]/page.tsx` | ✅ Updated |

### Optional Location + Types Page Fixes + Category Reorder + Unit Field + Cts Abbreviation ✅
| Task | File | Status |
|------|------|--------|
| `locationUrl` made optional in POST Zod schema (removed `.refine()`) | `api/estates/route.ts` | ✅ Done |
| PATCH schema already optional (no change needed) | `api/estates/[id]/route.ts` | ✅ Already ok |
| EstateForm: `required` removed from locationUrl input, label `*` removed | `components/admin/EstateForm.tsx` | ✅ Done |
| Deposer: `locationUrl` removed from step1 validation, label `*` removed | `app/deposer/page.tsx` | ✅ Done |
| Property-request API: `!locationUrl` removed from validation | `api/property-requests/route.ts` | ✅ Done |
| Types page: add form includes estate category checkboxes for PropertyType | `admin/types/page.tsx` | ✅ Added |
| Types page: add form includes unit selector (m, m², none) for number valueType | `admin/types/page.tsx` | ✅ Added |
| Types page: edit form includes unit selector for number valueType | `admin/types/page.tsx` | ✅ Added |
| Types page: add handler sends `categoryIds` + `unit` to POST | `admin/types/page.tsx` | ✅ Added |
| Types page: edit handler sends `unit` to PATCH | `admin/types/page.tsx` | ✅ Added |
| PropertyType POST endpoint accepts `unit` field | `api/types/property/route.ts` | ✅ Already handled via `rest` |
| PropertyType PATCH endpoint accepts `unit` field | `api/types/property/[id]/route.ts` | ✅ Already handled via `rest` |
| Types page: `TypeItem` interface includes `unit` | `admin/types/page.tsx` | ✅ Added |
| Types page: unit badge shown on property type items | `admin/types/page.tsx` | ✅ Added |
| EstateForm: `PropType` interface includes `unit: string \| null` | `components/admin/EstateForm.tsx` | ✅ Added |
| EstateForm: unit label shown next to number input | `components/admin/EstateForm.tsx` | ✅ Added |
| Estate detail: `unit` already displayed (no change needed) | `app/estate/[slug]/page.tsx` | ✅ Already done |
| Category reorder: `ArrowUp`/`ArrowDown` buttons on category headers | `admin/types/page.tsx` | ✅ Added |
| Category reorder: `handleReorderCategory` swaps `order` via PATCH | `admin/types/page.tsx` | ✅ Added |
| "M centimes" → "M Cts" in `formatPrice()` | `lib/utils.ts` | ✅ Updated |
| "MD centimes" → "MD Cts" in `formatPrice()` | `lib/utils.ts` | ✅ Updated |
| Price unit dropdown: "M centimes" → "M Cts", "MD centimes" → "MD Cts" | `EstateForm.tsx`, `deposer/page.tsx` | ✅ Updated |
| Property-requests fmt(): "M centimes" → "M Cts", "MD centimes" → "MD Cts" | `admin/property-requests/page.tsx` | ✅ Updated |

### Fix Custom Type Categories in Estate Form + Sub-Categories System ✅
| Task | File | Status |
|------|------|--------|
| Fix: all PropertyTypes shown in estate form (remove estate-category filter) | `components/admin/EstateForm.tsx` | ✅ Fixed |
| `TypeSubCategory` model with `categoryId` FK, one-level depth | `prisma/schema.prisma` | ✅ Created |
| `subCategoryId` FK on all 5 type models (PropertyType, EquipmentType, FunctionalityType, NearbyType, LegalPaperType) | `prisma/schema.prisma` | ✅ Added |
| DB schema pushed to Neon | Neon DB | ✅ Pushed |
| Sub-category CRUD API: GET/POST `/api/types/subcategories` | `api/types/subcategories/route.ts` | ✅ Created |
| Sub-category PATCH/DELETE `/api/types/subcategories/[id]` | `api/types/subcategories/[id]/route.ts` | ✅ Created |
| Categories GET includes `subCategories` with nested items | `api/types/categories/route.ts` | ✅ Updated |
| All 5 type POST endpoints accept `subCategoryId` | `api/types/*/route.ts` | ✅ Updated |
| Types page: create/rename/delete sub-categories per category | `admin/types/page.tsx` | ✅ Implemented |
| Types page: reorder sub-categories (ArrowUp/ArrowDown) | `admin/types/page.tsx` | ✅ Implemented |
| Types page: move items between sub-categories | `admin/types/page.tsx` | ✅ Implemented |
| Types page: items grouped by sub-category with "Non classé" for ungrouped | `admin/types/page.tsx` | ✅ Implemented |
| Deposer form: `TypeItem` interface includes `subCategoryId`/`subCategory` | `app/deposer/page.tsx` | ✅ Added |

### Dynamic TypeCategory Sections in Estate Form ✅
| Task | File | Status |
|------|------|--------|
| Server pages: fetch `TypeCategory[]` with nested items (all 5 models) | `admin/estates/new/page.tsx`, `admin/estates/[id]/edit/page.tsx` | ✅ Updated |
| Replace 4 hardcoded checkbox sections with dynamic TypeCategory rendering | `components/admin/EstateForm.tsx` | ✅ Replaced |
| Each TypeCategory becomes a section (including custom ones like "Installations & Services") | `components/admin/EstateForm.tsx` | ✅ Implemented |
| Items from all 5 models merged per-category, tagged by source model (`_model`) | `components/admin/EstateForm.tsx` | ✅ Implemented |
| `toggleMergedItem` routes to correct state per model type | `components/admin/EstateForm.tsx` | ✅ Implemented |
| PropertyType sections keep special value-input treatment | `components/admin/EstateForm.tsx` | ✅ Preserved |
| Submit payload unchanged (same state variables per type model) | `components/admin/EstateForm.tsx` | ✅ Compatible |

### TypeCategory-Ordered Product Page + Add Attribute Fix + Move Restoration ✅
| Task | File | Status |
|------|------|--------|
| Estate detail page: fetch TypeCategories with ordering | `app/estate/[slug]/page.tsx` | ✅ Added |
| Estate detail page: group attributes by TypeCategory (properties, equipments, functionalities, nearby, legal) | `app/estate/[slug]/page.tsx` | ✅ Implemented |
| Ungrouped items (no categoryId) shown under "Autres" section | `app/estate/[slug]/page.tsx` | ✅ Implemented |
| Move-between-categories restored on ChipItemRow only (NOT PropertyItemRow) | `admin/types/page.tsx` | ✅ Restored |
| Move handler PATCHes `categoryId` + clears `subCategoryId`, then calls `onRefresh()` (no premature state removal) | `admin/types/page.tsx` | ✅ Fixed |
| Display logic: items with orphaned `subCategoryId` (not matching any sub-category) shown as ungrouped | `admin/types/page.tsx` | ✅ Fixed |
| Add try/catch to equipment/functionality/nearby/legal POST endpoints (P2002 handling) | `api/types/*/route.ts` | ✅ Added |
| Add try/catch to all 5 DELETE type endpoints | `api/types/*/[id]/route.ts` | ✅ Added |
| Add try/catch to all 5 PATCH type endpoints | `api/types/*/[id]/route.ts` | ✅ Added |
| Client-side `handleDeleteItem` checks `res.ok` before removing from state | `admin/types/page.tsx` | ✅ Fixed |
| Client-side error handling: safe JSON parse in add/delete error branches | `admin/types/page.tsx` | ✅ Fixed |
| TypeScript compilation verified | `npx tsc --noEmit` | ✅ Clean |

### Per-Item Endpoint Resolution + Response Checking + Alphabetical Ordering ✅
| Task | File | Status |
|------|------|--------|
| `getItemEndpoint(cat, itemId)` resolves correct API endpoint per item type (fixes mixed-type custom categories) | `admin/types/page.tsx` | ✅ Created |
| `handleMoveItemToCategory` uses per-item endpoint + checks `res.ok` + shows error on failure | `admin/types/page.tsx` | ✅ Fixed |
| `handleMoveItemToSubCategory` uses per-item endpoint + checks `res.ok` + shows error on failure | `admin/types/page.tsx` | ✅ Fixed |
| `handleDeleteItem`, `handleToggleCategory`, `handleSaveEdit` use per-item endpoint | `admin/types/page.tsx` | ✅ Fixed |
| `TypeSubCategory` interface extended with type arrays for sub-category item lookup | `admin/types/page.tsx` | ✅ Added |
| PATCH `/api/types/equipment/[id]` logs request body + error details | `api/types/equipment/[id]/route.ts` | ✅ Added |
| `getItemsForCategory()` sorts merged arrays by `nameFr` | `admin/types/page.tsx` | ✅ Fixed |
| `sortedItems` useMemo ensures alphabetical display after local state mutations | `admin/types/page.tsx` | ✅ Added |
| `EstateForm.tsx` sections useMemo sorts merged items by `nameFr` across all type models | `components/admin/EstateForm.tsx` | ✅ Fixed |
| `groupByTypeCategory()` sorts items within each group by type `nameFr` | `app/estate/[slug]/page.tsx` | ✅ Fixed |

### Move Feature Root Cause Fix ✅
| Task | File | Status |
|------|------|--------|
| **ROOT CAUSE**: `getItemsForCategory()` used `SECTION_KEY_MAP` to return only ONE type array per slug-mapped category. Moving an EquipmentType to `installations-proches` put it in `cat.equipmentTypes`, but the function only returned `cat.nearbyTypes` — making moved items invisible on the types page | `admin/types/page.tsx` | ✅ Fixed |
| `getItemsForCategory()` now always merges ALL 5 type arrays regardless of slug, so cross-type moves are displayed correctly | `admin/types/page.tsx` | ✅ Fixed |

### Sub-Category Move Dropdown Fix ✅
| Task | File | Status |
|------|------|--------|
| Sub-category move `<select>` missing `value` prop — dropdown showed first option as selected instead of the item's actual sub-category | `admin/types/page.tsx` | ✅ Fixed |

### Sub-Categories in Estate Form + Detail Page ✅
| Task | File | Status |
|------|------|--------|
| Added `subCategory: true` to Prisma queries in admin new/edit estate pages so items carry sub-category info | `admin/estates/new/page.tsx`, `admin/estates/[id]/edit/page.tsx` | ✅ Fixed |
| Added `subCategory: true` to `getEstate()` Prisma query on detail page | `app/estate/[slug]/page.tsx` | ✅ Fixed |
| Added `groupBySubCat()` helper + sub-category header rendering per type within each category group | `app/estate/[slug]/page.tsx` | ✅ Fixed |
| EstateForm.tsx already had `groupBySubCategory()` logic — now receives sub-category data from server pages | `components/admin/EstateForm.tsx` | ✅ Working |
| Uncategorized items on detail page now labeled "Autres" matching admin form behavior | `app/estate/[slug]/page.tsx` | ✅ Fixed |

### Commission Display Feature (showCommission) ✅
| Task | File | Status |
|------|------|--------|
| `showCommission Boolean @default(false)` added to Estate model in Prisma schema | `prisma/schema.prisma` | ✅ Added |
| DB schema pushed to Neon | Neon DB | ✅ Pushed |
| `showCommission` added to `EstateCard` and `EstateWithRelations` TypeScript interfaces | `types/index.ts` | ✅ Added |
| `showCommission` added to POST Zod schema + create data | `api/estates/route.ts` | ✅ Added |
| `showCommission` added to PATCH Zod schema (auto-included in scalar fields) | `api/estates/[id]/route.ts` | ✅ Added |
| "Afficher le prix + commission agence (1%)" checkbox in admin form — only for SALE, disabled when "À négocier" | `components/admin/EstateForm.tsx` | ✅ Added |
| `showCommission` passed in form payload (forced `false` for non-SALE) | `components/admin/EstateForm.tsx` | ✅ Added |
| Admin pages serialize `showCommission` via `...e` spread (no explicit conversion needed — Boolean field) | `admin/estates/page.tsx`, `admin/estates/[id]/edit/page.tsx` | ✅ Automatic |
| EstateCard: when `showCommission && SALE && price != null`, displays `price * 1.01` via `formatPrice()` | `components/estate/EstateCard.tsx` | ✅ Implemented |
| Detail page: when `showCommission && SALE && price != null`, displays `price * 1.01` via `formatPrice()` | `app/estate/[slug]/page.tsx` | ✅ Implemented |
| Detail page: `showCommission` passed through for similar estates | `app/estate/[slug]/page.tsx` | ✅ Added |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Gallery Image Overlap Fix ✅
| Task | File | Status |
|------|------|--------|
| Root cause: `aspect-[4/3]` on primary image container conflicted with `md:h-full` in grid context, forcing width to 667px (500×4/3) beyond the ~400px grid cell, distorting track allocation and causing right column to overlap | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| Fix: outer grid uses `md:grid-cols-[1fr_400px]` for explicit track sizing (no aspect-ratio interference) | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| Fix: primary image uses `md:aspect-auto` to reset aspect-ratio on desktop (keeps `aspect-[4/3]` for mobile single-column) | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| Fix: secondary grid uses `auto-rows-fr` instead of `grid-rows-2` to guarantee equal row height distribution for absolutely-positioned `Image fill` children | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Gallery Lightbox Persistence Fix + Image Upload Limit ✅
| Task | File | Status |
|------|------|--------|
| **Root cause**: lightbox `Image` with `fill` lacked `key` prop — Next.js doesn't remount the internal `<img>` on src change without a key, causing the 5th image to persist when navigating | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| Added `key={activeIndex}` to lightbox `Image` to force remount on navigation | `components/estate/EstateGallery.tsx` | ✅ Fixed |
| `MAX_IMAGES` in public submission form: 10 → 20 | `app/deposer/page.tsx` | ✅ Updated |
| Admin form has no image limit (uploads one-by-one to `/api/upload`) | `components/admin/EstateForm.tsx` | ✅ No change needed |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### imagesHint i18n Hardcoded Limit Fix ✅
| Task | File | Status |
|------|------|--------|
| Updated `imagesHint` text from "10 images maximum" to "20 images maximum" in French locale | `i18n/locales/fr/index.ts` | ✅ Fixed |
| Updated `imagesHint` text from "10 صور كحد أقصى" to "20 صور كحد أقصى" in Arabic locale | `i18n/locales/ar/index.ts` | ✅ Fixed |
| Updated `imagesHint` text from "10 images maximum" to "20 images maximum" in English locale | `i18n/locales/en/index.ts` | ✅ Fixed |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Meta Pixel Domain Verification ✅
| Task | File | Status |
|------|------|--------|
| Added `facebook-domain-verification` meta tag via Next.js `metadata.other` in root layout | `app/layout.tsx` | ✅ Fixed |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Meta Pixel Integration ✅
| Task | File | Status |
|------|------|--------|
| Meta Pixel init + PageView via inline `<script dangerouslySetInnerHTML>` in root layout, reads `NEXT_PUBLIC_FB_PIXEL_ID` env var | `app/layout.tsx` | ✅ Fixed |
| `<noscript>` fallback `<img>` for non-JS users | `app/layout.tsx` | ✅ Fixed |
| Client component: fires `fbq('track', 'PageView')` on every App Router client-side navigation via `usePathname()` | `components/layout/FbPixel.tsx` | ✅ Created |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Vercel Analytics ✅
| Task | File | Status |
|------|------|--------|
| Installed `@vercel/analytics` package | `package.json` | ✅ Installed |
| Added `<Analytics />` component to root layout | `app/layout.tsx` | ✅ Fixed |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Vercel Speed Insights ✅
| Task | File | Status |
|------|------|--------|
| Installed `@vercel/speed-insights` package | `package.json` | ✅ Installed |
| Added `<SpeedInsights />` component to root layout | `app/layout.tsx` | ✅ Fixed |
| Build verified: `npx next build` compilation passes | — | ✅ Verified |

### Google Analytics ✅
| Task | File | Status |
|------|------|--------|
| gtag.js loaded via inline `<script async>` in root layout, reads `NEXT_PUBLIC_GA_MEASUREMENT_ID` env var | `app/layout.tsx` | ✅ Fixed |
| Client component: sends `gtag('config', ...)` with `page_path` on every App Router client-side navigation via `usePathname()` | `components/layout/GaAnalytics.tsx` | ✅ Created |
| Build verified: `npx next build` passes (43/43 pages) | — | ✅ Verified |

### Multi-Tenant Scoping (M2) ✅
| Task | File | Status |
|------|------|--------|
| Shared Neon DB, agency isolation via `agencyId` FK on all tenant models | `prisma/schema.prisma` | ✅ Done |
| Subdomain resolution `{slug}.immoprodz.com` (local `{slug}.localhost:3100`), `x-tenant-slug` header | `src/middleware.ts`, `src/lib/tenant.ts`, `src/lib/tenant-utils.ts` | ✅ Done |
| `resolveAgencyId()` used by public + admin API routes | `src/lib/tenant.ts` | ✅ Done |
| `getTenant()` server helper; `estate/[slug]` scoped by host agency | `src/app/estate/[slug]/page.tsx` | ✅ Done |
| Admin new/edit estate pages: agency-scoped categories/owners/types | `admin/estates/new/page.tsx`, `admin/estates/[id]/edit/page.tsx` | ✅ Done |
| `tenant.ts` `getTenantAgencyId` type fix | `src/lib/tenant.ts` | ✅ Done |
| Seed refactored with composite-unique `scopedSlug(name, agencyId)` | `prisma/seed.ts` | ✅ Done |
| Signup auto-activation + `trialEndsAt` (14-day trial) | `api/auth/signup/route.ts` | ✅ Done |

### Default-Catalog Bootstrapping ✅
| Task | File | Status |
|------|------|--------|
| `bootstrapAgencyDefaults()` — single source of truth for per-agency default catalog (categories, property/equipment/functionality/nearby/legal types, settings) | `src/lib/bootstrap.ts` | ✅ Created |
| Signup provisions defaults with rollback on failure | `api/auth/signup/route.ts` | ✅ Wired |
| Seed uses same bootstrap function | `prisma/seed.ts` | ✅ Wired |
| Deleting a type category reassigns items to `{agencyId, isSystem: true}` "Autre" | `api/types/categories/[id]/route.ts` | ✅ Fixed |
| Closes "fresh agency has no data" gap | — | ✅ Verified |

### Platform Admin (M3) ✅
| Task | File | Status |
|------|------|--------|
| `GET/PATCH /api/platform/agencies[...]` — `PLATFORM_SUPER_ADMIN` only, `_count` aggregates, Zod status enum | `api/platform/agencies/route.ts`, `api/platform/agencies/[id]/route.ts` | ✅ Created |
| Reactivating a LOCKED agency resets `trialEndsAt = now + 14d` | `api/platform/agencies/[id]/route.ts` | ✅ Implemented |
| `/platform` layout with global role guard + dark header | `app/platform/layout.tsx` | ✅ Created |
| Agency table (status badges, trial dates, counts, suspend/reactivate) | `app/platform/page.tsx` | ✅ Created |
| Verified via HTTP: list, non-owner PATCH 403, LOCKED→ACTIVE, non-platform redirect | — | ✅ Verified |

### Branding (M4) ✅
| Task | File | Status |
|------|------|--------|
| `AgencyBrand` interface (`name`, `logoUrl`, `primaryColor`) exported | `components/layout/Navbar.tsx` | ✅ Done |
| `Navbar`/`Footer` accept `agency` prop (logo image, colored fallback, inline `primaryColor`) | `components/layout/Navbar.tsx`, `components/layout/Footer.tsx` | ✅ Done |
| Home + estate detail pass `brand` from `getTenant()` | `app/layout.tsx`, `app/estate/[slug]/page.tsx` | ✅ Done |
| Defaults: `agency_name` from settings or `ImmoPro`, color `#16a34a` | `Navbar.tsx` | ✅ Done |
| Estate detail switched to `getTenant()` (returns `{ agency }`) | `app/estate/[slug]/page.tsx` | ✅ Done |

### Trial Gate + Role Redirects ✅
| Task | File | Status |
|------|------|--------|
| Middleware upgraded to `runtime: 'nodejs'` with pre-render trial gate (queries Neon via `@neondatabase/serverless`; Prisma engine DLL cannot load in middleware) | `src/middleware.ts` | ✅ Done |
| LOCKED or past `trialEndsAt` → 307 `/trial-expired` for agency users | `src/middleware.ts` | ✅ Done |
| Admin layout keeps gate as client-navigation fallback | `app/admin/layout.tsx` | ✅ Done |
| Signin redirects by role: `PLATFORM_SUPER_ADMIN` → `/platform`, else `/admin` | `app/auth/signin/page.tsx` | ✅ Done |
| Platform-only "Plateforme" link in admin top bar | `components/admin/AdminTopBar.tsx` | ✅ Done |
| Verified 10/10 matrix: ACTIVE/LOCKED/reactivated/unauthenticated/trial-expired | — | ✅ Verified |
| `@neondatabase/serverless ^1.1.0` installed | `package.json` | ✅ Installed |

### Required agencyId (M5) ✅
| Task | File | Status |
|------|------|--------|
| All 18 tenant models: `agencyId String?` → `agencyId String`, `agency Agency?` → `agency Agency` | `prisma/schema.prisma` | ✅ Changed |
| `User.agencyId` intentionally stays nullable (platform super admins) | `prisma/schema.prisma` | ✅ Kept |
| Orphan check: 0 rows with NULL `agencyId` pre-push | SQL check | ✅ Verified |
| `prisma validate` + `db push` + `generate` + `tsc --noEmit` clean | — | ✅ Verified |
| Runtime regression 11/11 (create owner/demand with required agencyId, trial gate, platform, roles) | — | ✅ Verified |
| Final `npm run build` passes (48/48 pages) | — | ✅ Verified |

## [ORPHANS & PENDING]

### Important (Should Fix)
| # | Issue | File | Status |
|---|-------|------|--------|
| 1 | No pagination on admin lists | Various admin pages | ✅ Fixed — `AdminPagination` component added to estates, owners, clients, orders, demands, sales, property-requests, notifications |
| 2 | Admin edit page for admins missing | `admin/admins/` | ✅ Fixed — inline edit form (name/email/role/password) wired to existing PATCH `/api/admins/[id]` |
| 3 | Deposer form: i18n for property type names from API | `app/deposer/page.tsx` | ✅ Already fixed — `typeName()`/`categoryName()` resolve by locale (fr/ar/en) |

### Nice to Have
| # | Issue | File | Status |
|---|-------|------|--------|
| 4 | EstateCard: show commune on public cards | `EstateCard.tsx` | ✅ Already fixed — card renders `district, city` when district present |
| 5 | Seed: add wilaya/district to sample estates | `prisma/seed.ts` | ✅ Already fixed — all 6 seed estates include `district` |

✅ **ORPHANS & PENDING: CLEARED — no remaining items.**

### Deploy Notes
| Item | Status |
|------|--------|
| Local `.env` must mirror Vercel envs (`DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, Cloudinary, email SMTP, `NEXT_PUBLIC_*`) | ⏳ Update |
| Vercel build command currently `npx prisma db push && npx prisma db seed && npm run build` — recommended: `npx prisma migrate deploy && npm run build` once a migration strategy is adopted | ⏳ Recommend |
| Sample estates still lack Cloudinary images (placeholder only) | ⏳ Optional |
