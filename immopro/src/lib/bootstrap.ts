// src/lib/bootstrap.ts — provisions the default catalog for a freshly created
// agency (type categories, estate categories, attribute types, site settings).
// Single source of truth shared by the signup flow and the seed script.
// Idempotent: safe to run on an agency that already has the catalog.

import { prisma } from './prisma'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// Global-unique slug per agency: appends a short, deterministic agency suffix.
function scopedSlug(name: string, agencyId: string): string {
  return `${slugify(name)}-${agencyId.slice(-6)}`
}

export type BootstrapResult = {
  typeCategories: Record<string, string>
  categories: Record<string, string>
  propertyTypes: Record<string, string>
  equipmentTypes: Record<string, string>
  functionalityTypes: Record<string, string>
  nearbyTypes: Record<string, string>
  legalPaperTypes: Record<string, string>
}

export async function bootstrapAgencyDefaults(
  agencyId: string,
  agencyName: string
): Promise<BootstrapResult> {
  const tc = await Promise.all(
    [
      { key: 'properties', nameFr: 'Propriétés de bien', nameAr: 'خصائص العقار', nameEn: 'Property Features', order: 1, isSystem: false },
      { key: 'equipments', nameFr: 'Équipements', nameAr: 'تجهيزات', nameEn: 'Equipments', order: 2, isSystem: false },
      { key: 'functionalities', nameFr: 'Fonctionnalités', nameAr: 'مزايا', nameEn: 'Functionalities', order: 3, isSystem: false },
      { key: 'nearby', nameFr: 'Installations proches', nameAr: 'المرافق القريبة', nameEn: 'Nearby Places', order: 4, isSystem: false },
      { key: 'legal', nameFr: 'Documents légaux', nameAr: 'الوثائق القانونية', nameEn: 'Legal Documents', order: 5, isSystem: false },
      { key: 'autre', nameFr: 'Autre', nameAr: 'أخرى', nameEn: 'Other', order: 999, isSystem: true },
    ].map(async (c) => {
      const existing = await prisma.typeCategory.findFirst({ where: { agencyId, nameFr: c.nameFr } })
      if (existing) return [c.key, existing.id] as const
      const created = await prisma.typeCategory.create({
        data: {
          agencyId,
          nameFr: c.nameFr,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          slug: scopedSlug(c.nameFr, agencyId),
          order: c.order,
          isSystem: c.isSystem,
        },
      })
      return [c.key, created.id] as const
    })
  )
  const typeCategories = Object.fromEntries(tc) as Record<string, string>

  const categories = await Promise.all(
    [
      { key: 'local', nameFr: 'Local commercial', nameAr: 'محل تجاري', nameEn: 'Commercial Space', icon: '🏪', order: 1 },
      { key: 'studio', nameFr: 'Studio', nameAr: 'استوديو', nameEn: 'Studio', icon: '🛋️', order: 2 },
      { key: 'villa', nameFr: 'Villa', nameAr: 'فيلا', nameEn: 'Villa', icon: '🏡', order: 3 },
      { key: 'niveauVilla', nameFr: 'Niveau de villa', nameAr: 'طابق فيلا', nameEn: 'Villa Floor', icon: '🏘️', order: 4 },
      { key: 'appartement', nameFr: 'Appartement', nameAr: 'شقة', nameEn: 'Apartment', icon: '🏢', order: 5 },
      { key: 'bureau', nameFr: 'Bureau', nameAr: 'مكتب', nameEn: 'Office', icon: '🏛️', order: 6 },
      { key: 'terrain', nameFr: 'Terrain', nameAr: 'أرض', nameEn: 'Land', icon: '🌳', order: 7 },
    ].map(async (c) => {
      const existing = await prisma.category.findFirst({ where: { agencyId, nameFr: c.nameFr } })
      if (existing) return [c.key, existing.id] as const
      const created = await prisma.category.create({
        data: {
          agencyId,
          nameFr: c.nameFr,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          icon: c.icon,
          order: c.order,
          slug: scopedSlug(c.nameFr, agencyId),
        },
      })
      return [c.key, created.id] as const
    })
  )
  const categoryMap = Object.fromEntries(categories) as Record<string, string>

  const propertyTypes = await Promise.all(
    [
      { key: 'surface', nameFr: 'Superficie', nameAr: 'المساحة', nameEn: 'Area', unit: 'm²', valueType: 'number' },
      { key: 'rooms', nameFr: 'Nombre de pièces', nameAr: 'عدد الغرف', nameEn: 'Rooms', unit: null, valueType: 'number' },
      { key: 'bedrooms', nameFr: 'Chambres', nameAr: 'غرف النوم', nameEn: 'Bedrooms', unit: null, valueType: 'number' },
      { key: 'bathrooms', nameFr: 'Salles de bain', nameAr: 'الحمامات', nameEn: 'Bathrooms', unit: null, valueType: 'number' },
      { key: 'floor', nameFr: 'Étage', nameAr: 'الطابق', nameEn: 'Floor', unit: null, valueType: 'number' },
      { key: 'totalFloors', nameFr: "Nombre d'étages", nameAr: 'عدد الطوابق', nameEn: 'Total Floors', unit: null, valueType: 'number' },
      { key: 'yearBuilt', nameFr: 'Année de construction', nameAr: 'سنة البناء', nameEn: 'Year Built', unit: null, valueType: 'date' },
    ].map(async (pt) => {
      const created = await prisma.propertyType.upsert({
        where: { agencyId_nameFr: { agencyId, nameFr: pt.nameFr } },
        update: { categoryId: typeCategories.properties },
        create: {
          agencyId,
          nameFr: pt.nameFr,
          nameAr: pt.nameAr,
          nameEn: pt.nameEn,
          unit: pt.unit,
          valueType: pt.valueType,
          categoryId: typeCategories.properties,
        },
      })
      return [pt.key, created.id] as const
    })
  )
  const propertyTypeMap = Object.fromEntries(propertyTypes) as Record<string, string>

  // Default estate-category associations: every default property type applies
  // to every default estate category.
  const allCategoryIds = Object.values(categoryMap)
  await prisma.propertyTypeCategory.createMany({
    data: Object.values(propertyTypeMap).flatMap((propertyTypeId) =>
      allCategoryIds.map((categoryId) => ({ propertyTypeId, categoryId }))
    ),
    skipDuplicates: true,
  })

  const equipmentTypes = await Promise.all(
    [
      { key: 'clim', nameFr: 'Climatisation', nameAr: 'تكييف', nameEn: 'Air Conditioning', icon: '❄️' },
      { key: 'heating', nameFr: 'Chauffage central', nameAr: 'تدفئة مركزية', nameEn: 'Central Heating', icon: '🔥' },
      { key: 'elevator', nameFr: 'Ascenseur', nameAr: 'مصعد', nameEn: 'Elevator', icon: '🛗' },
      { key: 'parking', nameFr: 'Parking', nameAr: 'موقف سيارات', nameEn: 'Parking', icon: '🚗' },
      { key: 'pool', nameFr: 'Piscine', nameAr: 'مسبح', nameEn: 'Pool', icon: '🏊' },
      { key: 'garden', nameFr: 'Jardin', nameAr: 'حديقة', nameEn: 'Garden', icon: '🌿' },
      { key: 'balcony', nameFr: 'Balcon', nameAr: 'شرفة', nameEn: 'Balcony', icon: '🌅' },
      { key: 'security', nameFr: 'Sécurité 24h', nameAr: 'أمن 24 ساعة', nameEn: '24h Security', icon: '🔒' },
      { key: 'internet', nameFr: 'Internet fibre', nameAr: 'إنترنت ألياف', nameEn: 'Fiber Internet', icon: '📶' },
      { key: 'kitchen', nameFr: 'Cuisine équipée', nameAr: 'مطبخ مجهز', nameEn: 'Equipped Kitchen', icon: '🍳' },
    ].map(async (eq) => {
      const created = await prisma.equipmentType.upsert({
        where: { agencyId_nameFr: { agencyId, nameFr: eq.nameFr } },
        update: { categoryId: typeCategories.equipments },
        create: {
          agencyId,
          nameFr: eq.nameFr,
          nameAr: eq.nameAr,
          nameEn: eq.nameEn,
          icon: eq.icon,
          categoryId: typeCategories.equipments,
        },
      })
      return [eq.key, created.id] as const
    })
  )
  const equipmentTypeMap = Object.fromEntries(equipmentTypes) as Record<string, string>

  const functionalityTypes = await Promise.all(
    [
      { key: 'furnished', nameFr: 'Meublé', nameAr: 'مفروش', nameEn: 'Furnished', icon: '🛋️' },
      { key: 'seaView', nameFr: 'Vue mer', nameAr: 'إطلالة بحرية', nameEn: 'Sea View', icon: '🌊' },
      { key: 'mountainView', nameFr: 'Vue montagne', nameAr: 'إطلالة جبلية', nameEn: 'Mountain View', icon: '⛰️' },
      { key: 'bright', nameFr: 'Lumineux', nameAr: 'مضيء', nameEn: 'Bright', icon: '☀️' },
      { key: 'quiet', nameFr: 'Calme', nameAr: 'هادئ', nameEn: 'Quiet', icon: '🤫' },
      { key: 'disabled', nameFr: 'Accès PMR', nameAr: 'وصول ذوي الاحتياجات', nameEn: 'Disability Access', icon: '♿' },
    ].map(async (fn) => {
      const created = await prisma.functionalityType.upsert({
        where: { agencyId_nameFr: { agencyId, nameFr: fn.nameFr } },
        update: { categoryId: typeCategories.functionalities },
        create: {
          agencyId,
          nameFr: fn.nameFr,
          nameAr: fn.nameAr,
          nameEn: fn.nameEn,
          icon: fn.icon,
          categoryId: typeCategories.functionalities,
        },
      })
      return [fn.key, created.id] as const
    })
  )
  const functionalityTypeMap = Object.fromEntries(functionalityTypes) as Record<string, string>

  const nearbyTypes = await Promise.all(
    [
      { key: 'school', nameFr: 'École', nameAr: 'مدرسة', nameEn: 'School', icon: '🏫' },
      { key: 'hospital', nameFr: 'Hôpital', nameAr: 'مستشفى', nameEn: 'Hospital', icon: '🏥' },
      { key: 'mosque', nameFr: 'Mosquée', nameAr: 'مسجد', nameEn: 'Mosque', icon: '🕌' },
      { key: 'supermarket', nameFr: 'Supermarché', nameAr: 'سوبرماركت', nameEn: 'Supermarket', icon: '🛒' },
      { key: 'transport', nameFr: 'Transport public', nameAr: 'نقل عام', nameEn: 'Public Transport', icon: '🚌' },
      { key: 'university', nameFr: 'Université', nameAr: 'جامعة', nameEn: 'University', icon: '🎓' },
      { key: 'pharmacy', nameFr: 'Pharmacie', nameAr: 'صيدلية', nameEn: 'Pharmacy', icon: '💊' },
      { key: 'bank', nameFr: 'Banque', nameAr: 'بنك', nameEn: 'Bank', icon: '🏦' },
    ].map(async (nt) => {
      const created = await prisma.nearbyType.upsert({
        where: { agencyId_nameFr: { agencyId, nameFr: nt.nameFr } },
        update: { categoryId: typeCategories.nearby },
        create: {
          agencyId,
          nameFr: nt.nameFr,
          nameAr: nt.nameAr,
          nameEn: nt.nameEn,
          icon: nt.icon,
          categoryId: typeCategories.nearby,
        },
      })
      return [nt.key, created.id] as const
    })
  )
  const nearbyTypeMap = Object.fromEntries(nearbyTypes) as Record<string, string>

  const legalPaperTypes = await Promise.all(
    [
      { key: 'deed', nameFr: 'Acte de propriété', nameAr: 'عقد الملكية', nameEn: 'Property Deed' },
      { key: 'buildingPermit', nameFr: 'Permis de construire', nameAr: 'رخصة البناء', nameEn: 'Building Permit' },
      { key: 'conformity', nameFr: 'Certificat de conformité', nameAr: 'شهادة المطابقة', nameEn: 'Conformity Certificate' },
      { key: 'cadastral', nameFr: 'Plan cadastral', nameAr: 'مخطط مساحي', nameEn: 'Cadastral Plan' },
      { key: 'landTitle', nameFr: 'Titre foncier', nameAr: 'سند الملكية', nameEn: 'Land Title' },
    ].map(async (lp) => {
      const created = await prisma.legalPaperType.upsert({
        where: { agencyId_nameFr: { agencyId, nameFr: lp.nameFr } },
        update: { categoryId: typeCategories.legal },
        create: {
          agencyId,
          nameFr: lp.nameFr,
          nameAr: lp.nameAr,
          nameEn: lp.nameEn,
          categoryId: typeCategories.legal,
        },
      })
      return [lp.key, created.id] as const
    })
  )
  const legalPaperTypeMap = Object.fromEntries(legalPaperTypes) as Record<string, string>

  await prisma.siteSettings.upsert({
    where: { agencyId_key: { agencyId, key: 'agency_name' } },
    update: { value: agencyName },
    create: { agencyId, key: 'agency_name', value: agencyName },
  })
  await prisma.siteSettings.upsert({
    where: { agencyId_key: { agencyId, key: 'default_commission_rate' } },
    update: {},
    create: { agencyId, key: 'default_commission_rate', value: '3' },
  })

  return {
    typeCategories,
    categories: categoryMap,
    propertyTypes: propertyTypeMap,
    equipmentTypes: equipmentTypeMap,
    functionalityTypes: functionalityTypeMap,
    nearbyTypes: nearbyTypeMap,
    legalPaperTypes: legalPaperTypeMap,
  }
}
