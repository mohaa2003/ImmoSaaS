// prisma/seed.ts
import { PrismaClient, TransactionType, EstateStatus, AgencyStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { bootstrapAgencyDefaults } from '../src/lib/bootstrap'

const prisma = new PrismaClient()

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

async function main() {
  console.log('🌱 Seeding database...')

  // Platform Super Admin (no agency)
  const hashedPassword = await bcrypt.hash('Admin@123456', 12)
  await prisma.user.upsert({
    where: { email: 'admin@immopro.dz' },
    update: { role: 'PLATFORM_SUPER_ADMIN' },
    create: {
      name: 'Platform Super Admin',
      email: 'admin@immopro.dz',
      password: hashedPassword,
      role: 'PLATFORM_SUPER_ADMIN',
    },
  })

  // Default agency (ImmoPro) — the tenant for all seeded data
  const trialEndsAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
  const agency = await prisma.agency.upsert({
    where: { slug: 'immopro' },
    update: {},
    create: {
      name: 'ImmoPro',
      slug: 'immopro',
      logoUrl: null,
      primaryColor: '#16a34a',
      status: AgencyStatus.ACTIVE,
      trialEndsAt,
    },
  })

  const agencyId = agency.id

  // Agency super admin
  await prisma.user.upsert({
    where: { email: 'agency@immopro.dz' },
    update: { agencyId },
    create: {
      name: 'Agency Admin',
      email: 'agency@immopro.dz',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      agencyId,
    },
  })

  // Default catalog (type categories, estate categories, attribute types, settings)
  const catalog = await bootstrapAgencyDefaults(agencyId, agency.name)

  // Sample testimonials
  const testimonials = [
    {
      name: 'Karim Benali',
      role: "Chef d'entreprise",
      textFr: "ImmoPro m'a aidé à trouver le local commercial idéal pour mon entreprise en moins d'une semaine. Service impeccable et professionnel.",
      textAr: 'ساعدني ImmoPro في إيجاد المحل التجاري المثالي لشركتي في أقل من أسبوع. خدمة لا تشوبها شائبة واحترافية.',
      textEn: 'ImmoPro helped me find the ideal commercial space for my business in less than a week. Impeccable and professional service.',
      rating: 5,
      isActive: true,
      order: 1,
    },
    {
      name: 'Fatima Zahia',
      role: 'Architecte',
      textFr: "J'ai vendu mon appartement grâce à ImmoPro en un temps record. Leur équipe est à l'écoute et très réactive.",
      textAr: 'بعت شقتي من خلال ImmoPro في وقت قياسي. فريقهم منصت ومتجاوب جدًا.',
      textEn: 'I sold my apartment through ImmoPro in record time. Their team is attentive and very responsive.',
      rating: 5,
      isActive: true,
      order: 2,
    },
    {
      name: 'Youcef Meziane',
      role: 'Médecin',
      textFr: "Excellente agence! J'ai loué une villa magnifique grâce à leur réseau. Je recommande vivement.",
      textAr: 'وكالة ممتازة! استأجرت فيلا رائعة من خلال شبكتهم. أنصح بها بشدة.',
      textEn: 'Excellent agency! I rented a beautiful villa through their network. Highly recommended.',
      rating: 5,
      isActive: true,
      order: 3,
    },
  ]
  for (const t of testimonials) {
    await prisma.testimonial.create({ data: { ...t, agencyId } }).catch(() => {})
  }

  // Sample Owners
  const owners = [
    { name: 'Mohamed Boudiaf', phone: '0555123456', whatsapp: '0555123456', email: 'mohamed@example.com', address: 'Bab Ezzouar, Alger' },
    { name: 'Amina Khelifi', phone: '0661987654', whatsapp: '0661987654', email: 'amina@example.com', address: 'Hydra, Alger' },
    { name: 'Youcef Hadj', phone: '0770456789', whatsapp: '0770456789', address: 'Oran Centre' },
    { name: 'Fatima Bensalem', phone: '0550321654', whatsapp: '0550321654', email: 'fatima@example.com', address: 'Constantine' },
  ]
  const createdOwners = []
  for (const o of owners) {
    const owner = await prisma.owner.upsert({
      where: { id: `seed-owner-${o.name.replace(/\s/g, '-')}` },
      update: { agencyId },
      create: { id: `seed-owner-${o.name.replace(/\s/g, '-')}`, ...o, agencyId },
    })
    createdOwners.push(owner)
  }

  // Sample Clients
  const clients = [
    { name: 'Ahmed Benali', whatsapp: '0555789012', phone: '0555789012', notes: 'Looking for villa in Hydra' },
    { name: 'Sara Mebarki', whatsapp: '0661234567', phone: '0661234567', notes: 'Interested in studios for investment' },
    { name: 'Karim Zeroual', whatsapp: '0770890123', phone: '0770890123' },
  ]
  for (const c of clients) {
    await prisma.client.upsert({
      where: { id: `seed-client-${c.name.replace(/\s/g, '-')}` },
      update: { agencyId },
      create: { id: `seed-client-${c.name.replace(/\s/g, '-')}`, ...c, agencyId },
    })
  }

  const C = catalog.categories
  const PT = catalog.propertyTypes
  const EQ = catalog.equipmentTypes
  const FN = catalog.functionalityTypes
  const NT = catalog.nearbyTypes

  // Sample Estates
  const estates = [
    {
      titleFr: 'Villa de luxe à Hydra',
      titleAr: 'فيلا فاخرة بحيدرة',
      titleEn: 'Luxury Villa in Hydra',
      descriptionFr: "Magnifique villa moderne avec piscine et jardin spacieux. Située dans le quartier prestigieux d'Hydra, cette villa offre un cadre de vie exceptionnel avec vue panoramique sur la baie d'Alger.",
      descriptionAr: 'فيلا حديثة رائعة مع مسبح وحديقة واسعة. تقع في حي حيدرة الراقي وتقدم بيئة معيشة استثنائية مع إطلالة بحرية.',
      descriptionEn: 'Stunning modern villa with pool and spacious garden. Located in the prestigious Hydra neighborhood, this villa offers an exceptional living environment with panoramic views of the Bay of Algiers.',
      slug: slugify('Villa de luxe à Hydra'),
      categoryId: C.villa,
      ownerId: createdOwners[1].id,
      transaction: TransactionType.SALE,
      status: EstateStatus.AVAILABLE,
      price: 25000000,
      city: 'Alger',
      district: 'Hydra',
      address: 'Rue des Frères Abbas, Hydra',
      surface: 350,
      rooms: 8,
      bedrooms: 5,
      bathrooms: 3,
      floors: 2,
      yearBuilt: 2020,
      featured: true,
    },
    {
      titleFr: 'Appartement moderne Bab Ezzouar',
      titleAr: 'شقة حديثة باب الزوار',
      titleEn: 'Modern Apartment in Bab Ezzouar',
      descriptionFr: 'Bel appartement spacieux dans la résidence El Baraka. À proximité de toutes les commodités, transports et centres commerciaux. Idéal pour famille.',
      descriptionAr: 'شقة واسعة جميلة في م residence البركة. قريبة من جميع المرافق والمواصلات ومراكز التسوق. مثالية للعائلات.',
      descriptionEn: 'Spacious beautiful apartment in El Baraka residence. Close to all amenities, transport and shopping centers. Ideal for families.',
      slug: slugify('Appartement moderne Bab Ezzouar'),
      categoryId: C.appartement,
      ownerId: createdOwners[0].id,
      transaction: TransactionType.SALE,
      status: EstateStatus.AVAILABLE,
      price: 8500000,
      city: 'Alger',
      district: 'Bab Ezzouar',
      address: 'Résidence El Baraka, Lot 42',
      surface: 120,
      rooms: 4,
      bedrooms: 3,
      bathrooms: 2,
      floors: 8,
      floor: 5,
      yearBuilt: 2018,
      featured: true,
    },
    {
      titleFr: 'Studio meublé centre-ville',
      titleAr: 'استوديو مفروش وسط المدينة',
      titleEn: 'Furnished Studio Downtown',
      descriptionFr: "Charmant studio entièrement meublé et équipé au cœur d'Alger Centre. Parfait pour étudiant ou jeune professionnel. Meublé avec goût, climatisé, internet fibre.",
      descriptionAr: 'استوديو ساحر مفروش بالكامل ومجهز في قلب وسط الجزائر. مثالي لطالب أو محترف شاب.',
      descriptionEn: 'Charming fully furnished and equipped studio in the heart of downtown Algiers. Perfect for students or young professionals.',
      slug: slugify('Studio meublé centre-ville'),
      categoryId: C.studio,
      ownerId: createdOwners[2].id,
      transaction: TransactionType.RENT,
      status: EstateStatus.AVAILABLE,
      price: 25000,
      city: 'Alger',
      district: 'Centre-ville',
      address: 'Rue Didouche Mourad',
      surface: 35,
      rooms: 1,
      bedrooms: 0,
      bathrooms: 1,
      floors: 6,
      floor: 3,
      yearBuilt: 2010,
      featured: false,
    },
    {
      titleFr: 'Local commercial Oran',
      titleAr: 'محل تجاري وهران',
      titleEn: 'Commercial Space in Oran',
      descriptionFr: "Excellent local commercial sur le boulevard principal d'Oran. Idéal pour boutique, pharmacy ou cabinet médical. Fort trafic piéton.",
      descriptionAr: 'محل تجاري ممتاز على الشارع الرئيسي لوهران. مثالي لمتجر أو صيدلية أو عيادة طبية.',
      descriptionEn: 'Excellent commercial space on the main boulevard of Oran. Ideal for boutique, pharmacy or medical office.',
      slug: slugify('Local commercial Oran'),
      categoryId: C.local,
      ownerId: createdOwners[3].id,
      transaction: TransactionType.RENT,
      status: EstateStatus.AVAILABLE,
      price: 150000,
      city: 'Oran',
      district: 'Boulevard Emir Abdelkader',
      surface: 80,
      rooms: 3,
      floors: 4,
      floor: 0,
      yearBuilt: 2015,
      featured: false,
    },
    {
      titleFr: 'Bureau moderne Algiers',
      titleAr: 'مكتب حديث بالجزائر العاصمة',
      titleEn: 'Modern Office in Algiers',
      descriptionFr: "Espace de bureau professionnel dans le quartier des affaires d'Alger. Climatisé, sécurisé 24h/24, avec place de parking.",
      descriptionAr: 'مساحة مكتبية احترافية في حي الأعمال بالجزائر. مكيفة، آمنة 24 ساعة، مع موقف سيارات.',
      descriptionEn: 'Professional office space in the business district of Algiers. Air-conditioned, 24/7 security, with parking space.',
      slug: slugify('Bureau moderne Algiers'),
      categoryId: C.bureau,
      ownerId: createdOwners[0].id,
      transaction: TransactionType.RENT,
      status: EstateStatus.AVAILABLE,
      price: 80000,
      city: 'Alger',
      district: 'Bir Mourad Raïs',
      surface: 150,
      rooms: 5,
      bathrooms: 2,
      floors: 10,
      floor: 7,
      yearBuilt: 2022,
      featured: false,
    },
    {
      titleFr: 'Terrain constructible Tipaza',
      titleAr: 'أرض قابلة للبناء تيبازة',
      titleEn: 'Buildable Land in Tipaza',
      descriptionFr: "Grand terrain constructible avec vue mer à Tipasa. Documents réguliers, titre foncier disponible. Idéal pour villa ou résidence.",
      descriptionAr: 'أرض بناء كبيرة مع إطلالة بحرية في تيبازة. الوثائق منتظمة، سند الملكية متوفر. مثالية لفيلا أو مبنى سكني.',
      descriptionEn: 'Large buildable land with sea view in Tipaza. Regular documents, land title available. Ideal for villa or residence.',
      slug: slugify('Terrain constructible Tipaza'),
      categoryId: C.terrain,
      ownerId: createdOwners[1].id,
      transaction: TransactionType.SALE,
      status: EstateStatus.AVAILABLE,
      price: 5000000,
      city: 'Tipaza',
      district: 'Kolea',
      surface: 800,
      yearBuilt: null,
      featured: true,
    },
  ]

  for (const estate of estates) {
    const created = await prisma.estate.upsert({
      where: { slug: estate.slug },
      update: { agencyId },
      create: { ...(estate as any), agencyId },
    })

    const attach = async (
      create: (estateId: string) => Promise<unknown>
    ) => {
      await create(created.id).catch(() => {})
    }

    if (EQ.clim) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.clim } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.clim },
    }))
    if (EQ.internet && estate.categoryId !== C.terrain) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.internet } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.internet },
    }))
    if (EQ.parking && estate.categoryId === C.villa) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.parking } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.parking },
    }))
    if (EQ.pool && estate.categoryId === C.villa) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.pool } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.pool },
    }))
    if (EQ.garden && estate.categoryId === C.villa) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.garden } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.garden },
    }))
    if (EQ.elevator && (estate.categoryId === C.appartement || estate.categoryId === C.bureau)) await attach((id) => prisma.estateEquipment.upsert({
      where: { estateId_equipmentTypeId: { estateId: id, equipmentTypeId: EQ.elevator } },
      update: {},
      create: { estateId: id, equipmentTypeId: EQ.elevator },
    }))

    if (FN.furnished && estate.categoryId === C.studio) await attach((id) => prisma.estateFunctionality.upsert({
      where: { estateId_functionalityTypeId: { estateId: id, functionalityTypeId: FN.furnished } },
      update: {},
      create: { estateId: id, functionalityTypeId: FN.furnished },
    }))
    if (FN.seaView && (estate.categoryId === C.villa || estate.categoryId === C.terrain)) await attach((id) => prisma.estateFunctionality.upsert({
      where: { estateId_functionalityTypeId: { estateId: id, functionalityTypeId: FN.seaView } },
      update: {},
      create: { estateId: id, functionalityTypeId: FN.seaView },
    }))
    if (FN.bright) await attach((id) => prisma.estateFunctionality.upsert({
      where: { estateId_functionalityTypeId: { estateId: id, functionalityTypeId: FN.bright } },
      update: {},
      create: { estateId: id, functionalityTypeId: FN.bright },
    }))

    if (NT.school) await attach((id) => prisma.estateNearby.upsert({
      where: { estateId_nearbyTypeId: { estateId: id, nearbyTypeId: NT.school } },
      update: { distance: '500m' },
      create: { estateId: id, nearbyTypeId: NT.school, distance: '500m' },
    }))
    if (NT.supermarket) await attach((id) => prisma.estateNearby.upsert({
      where: { estateId_nearbyTypeId: { estateId: id, nearbyTypeId: NT.supermarket } },
      update: { distance: '300m' },
      create: { estateId: id, nearbyTypeId: NT.supermarket, distance: '300m' },
    }))
    if (NT.hospital && estate.categoryId === C.villa) await attach((id) => prisma.estateNearby.upsert({
      where: { estateId_nearbyTypeId: { estateId: id, nearbyTypeId: NT.hospital } },
      update: { distance: '2km' },
      create: { estateId: id, nearbyTypeId: NT.hospital, distance: '2km' },
    }))
  }

  console.log('✅ Seed complete!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
