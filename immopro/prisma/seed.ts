// prisma/seed.ts
import { PrismaClient, TransactionType, EstateStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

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

  // Super Admin
  const hashedPassword = await bcrypt.hash('Admin@123456', 12)
  await prisma.user.upsert({
    where: { email: 'admin@immopro.dz' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@immopro.dz',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
    },
  })

  // Categories
  const categories = [
    { nameFr: 'Local commercial', nameAr: 'محل تجاري', nameEn: 'Commercial Space', slug: 'local', icon: '🏪', order: 1 },
    { nameFr: 'Studio', nameAr: 'استوديو', nameEn: 'Studio', slug: 'studio', icon: '🛋️', order: 2 },
    { nameFr: 'Villa', nameAr: 'فيلا', nameEn: 'Villa', slug: 'villa', icon: '🏡', order: 3 },
    { nameFr: 'Niveau de villa', nameAr: 'طابق فيلا', nameEn: 'Villa Floor', slug: 'niveau-villa', icon: '🏘️', order: 4 },
    { nameFr: 'Appartement', nameAr: 'شقة', nameEn: 'Apartment', slug: 'appartement', icon: '🏢', order: 5 },
    { nameFr: 'Bureau', nameAr: 'مكتب', nameEn: 'Office', slug: 'bureau', icon: '🏛️', order: 6 },
    { nameFr: 'Terrain', nameAr: 'أرض', nameEn: 'Land', slug: 'terrain', icon: '🌳', order: 7 },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }

  // Property types
  const propertyTypes = [
    { nameFr: 'Superficie', nameAr: 'المساحة', nameEn: 'Area', unit: 'm²', valueType: 'number' },
    { nameFr: 'Nombre de pièces', nameAr: 'عدد الغرف', nameEn: 'Rooms', unit: null, valueType: 'number' },
    { nameFr: 'Chambres', nameAr: 'غرف النوم', nameEn: 'Bedrooms', unit: null, valueType: 'number' },
    { nameFr: 'Salles de bain', nameAr: 'الحمامات', nameEn: 'Bathrooms', unit: null, valueType: 'number' },
    { nameFr: 'Étage', nameAr: 'الطابق', nameEn: 'Floor', unit: null, valueType: 'number' },
    { nameFr: 'Nombre d\'étages', nameAr: 'عدد الطوابق', nameEn: 'Total Floors', unit: null, valueType: 'number' },
    { nameFr: 'Année de construction', nameAr: 'سنة البناء', nameEn: 'Year Built', unit: null, valueType: 'date' },
  ]
  for (const pt of propertyTypes) {
    await prisma.propertyType.upsert({
      where: { nameFr: pt.nameFr },
      update: { valueType: pt.valueType },
      create: pt,
    })
  }

  // Equipment types
  const equipments = [
    { nameFr: 'Climatisation', nameAr: 'تكييف', nameEn: 'Air Conditioning', icon: '❄️' },
    { nameFr: 'Chauffage central', nameAr: 'تدفئة مركزية', nameEn: 'Central Heating', icon: '🔥' },
    { nameFr: 'Ascenseur', nameAr: 'مصعد', nameEn: 'Elevator', icon: '🛗' },
    { nameFr: 'Parking', nameAr: 'موقف سيارات', nameEn: 'Parking', icon: '🚗' },
    { nameFr: 'Piscine', nameAr: 'مسبح', nameEn: 'Pool', icon: '🏊' },
    { nameFr: 'Jardin', nameAr: 'حديقة', nameEn: 'Garden', icon: '🌿' },
    { nameFr: 'Balcon', nameAr: 'شرفة', nameEn: 'Balcony', icon: '🌅' },
    { nameFr: 'Sécurité 24h', nameAr: 'أمن 24 ساعة', nameEn: '24h Security', icon: '🔒' },
    { nameFr: 'Internet fibre', nameAr: 'إنترنت ألياف', nameEn: 'Fiber Internet', icon: '📶' },
    { nameFr: 'Cuisine équipée', nameAr: 'مطبخ مجهز', nameEn: 'Equipped Kitchen', icon: '🍳' },
  ]
  for (const eq of equipments) {
    await prisma.equipmentType.upsert({
      where: { nameFr: eq.nameFr },
      update: { nameAr: eq.nameAr, nameEn: eq.nameEn, icon: eq.icon },
      create: eq,
    })
  }

  // Functionality types
  const functionalities = [
    { nameFr: 'Meublé', nameAr: 'مفروش', nameEn: 'Furnished', icon: '🛋️' },
    { nameFr: 'Vue mer', nameAr: 'إطلالة بحرية', nameEn: 'Sea View', icon: '🌊' },
    { nameFr: 'Vue montagne', nameAr: 'إطلالة جبلية', nameEn: 'Mountain View', icon: '⛰️' },
    { nameFr: 'Lumineux', nameAr: 'مضيء', nameEn: 'Bright', icon: '☀️' },
    { nameFr: 'Calme', nameAr: 'هادئ', nameEn: 'Quiet', icon: '🤫' },
    { nameFr: 'Accès PMR', nameAr: 'وصول ذوي الاحتياجات', nameEn: 'Disability Access', icon: '♿' },
  ]
  for (const fn of functionalities) {
    await prisma.functionalityType.upsert({
      where: { nameFr: fn.nameFr },
      update: { nameAr: fn.nameAr, nameEn: fn.nameEn, icon: fn.icon },
      create: fn,
    })
  }

  // Nearby types
  const nearbyTypes = [
    { nameFr: 'École', nameAr: 'مدرسة', nameEn: 'School', icon: '🏫' },
    { nameFr: 'Hôpital', nameAr: 'مستشفى', nameEn: 'Hospital', icon: '🏥' },
    { nameFr: 'Mosquée', nameAr: 'مسجد', nameEn: 'Mosque', icon: '🕌' },
    { nameFr: 'Supermarché', nameAr: 'سوبرماركت', nameEn: 'Supermarket', icon: '🛒' },
    { nameFr: 'Transport public', nameAr: 'نقل عام', nameEn: 'Public Transport', icon: '🚌' },
    { nameFr: 'Université', nameAr: 'جامعة', nameEn: 'University', icon: '🎓' },
    { nameFr: 'Pharmacie', nameAr: 'صيدلية', nameEn: 'Pharmacy', icon: '💊' },
    { nameFr: 'Banque', nameAr: 'بنك', nameEn: 'Bank', icon: '🏦' },
  ]
  for (const nt of nearbyTypes) {
    await prisma.nearbyType.upsert({
      where: { nameFr: nt.nameFr },
      update: { nameAr: nt.nameAr, nameEn: nt.nameEn, icon: nt.icon },
      create: nt,
    })
  }

  // Legal paper types
  const legalPapers = [
    { nameFr: 'Acte de propriété', nameAr: 'عقد الملكية', nameEn: 'Property Deed' },
    { nameFr: 'Permis de construire', nameAr: 'رخصة البناء', nameEn: 'Building Permit' },
    { nameFr: 'Certificat de conformité', nameAr: 'شهادة المطابقة', nameEn: 'Conformity Certificate' },
    { nameFr: 'Plan cadastral', nameAr: 'مخطط مساحي', nameEn: 'Cadastral Plan' },
    { nameFr: 'Titre foncier', nameAr: 'سند الملكية', nameEn: 'Land Title' },
  ]
  for (const lp of legalPapers) {
    await prisma.legalPaperType.upsert({
      where: { nameFr: lp.nameFr },
      update: { nameAr: lp.nameAr, nameEn: lp.nameEn },
      create: lp,
    })
  }

  // Sample testimonials
  const testimonials = [
    {
      name: 'Karim Benali',
      role: 'Chef d\'entreprise',
      textFr: 'ImmoPro m\'a aidé à trouver le local commercial idéal pour mon entreprise en moins d\'une semaine. Service impeccable et professionnel.',
      textAr: 'ساعدني ImmoPro في إيجاد المحل التجاري المثالي لشركتي في أقل من أسبوع. خدمة لا تشوبها شائبة واحترافية.',
      textEn: 'ImmoPro helped me find the ideal commercial space for my business in less than a week. Impeccable and professional service.',
      rating: 5,
      isActive: true,
      order: 1,
    },
    {
      name: 'Fatima Zahia',
      role: 'Architecte',
      textFr: 'J\'ai vendu mon appartement grâce à ImmoPro en un temps record. Leur équipe est à l\'écoute et très réactive.',
      textAr: 'بعت شقتي من خلال ImmoPro في وقت قياسي. فريقهم منصت ومتجاوب جدًا.',
      textEn: 'I sold my apartment through ImmoPro in record time. Their team is attentive and very responsive.',
      rating: 5,
      isActive: true,
      order: 2,
    },
    {
      name: 'Youcef Meziane',
      role: 'Médecin',
      textFr: 'Excellente agence! J\'ai loué une villa magnifique grâce à leur réseau. Je recommande vivement.',
      textAr: 'وكالة ممتازة! استأجرت فيلا رائعة من خلال شبكتهم. أنصح بها بشدة.',
      textEn: 'Excellent agency! I rented a beautiful villa through their network. Highly recommended.',
      rating: 5,
      isActive: true,
      order: 3,
    },
  ]
  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t }).catch(() => {})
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
      update: {},
      create: { id: `seed-owner-${o.name.replace(/\s/g, '-')}`, ...o },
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
      update: {},
      create: { id: `seed-client-${c.name.replace(/\s/g, '-')}`, ...c },
    })
  }

  // Fetch category and property type IDs
  const villaCat = await prisma.category.findUnique({ where: { slug: 'villa' } })
  const appCat = await prisma.category.findUnique({ where: { slug: 'appartement' } })
  const studioCat = await prisma.category.findUnique({ where: { slug: 'studio' } })
  const localCat = await prisma.category.findUnique({ where: { slug: 'local' } })
  const bureauCat = await prisma.category.findUnique({ where: { slug: 'bureau' } })
  const terrainCat = await prisma.category.findUnique({ where: { slug: 'terrain' } })

    const surfaceType = await prisma.propertyType.findFirst({ where: { nameEn: 'Area' } })
  const roomsType = await prisma.propertyType.findFirst({ where: { nameEn: 'Rooms' } })
  const bedroomsType = await prisma.propertyType.findFirst({ where: { nameEn: 'Bedrooms' } })
  const bathroomsType = await prisma.propertyType.findFirst({ where: { nameEn: 'Bathrooms' } })

  const climType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Air Conditioning' } })
  const parkingType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Parking' } })
  const poolType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Pool' } })
  const gardenType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Garden' } })
  const internetType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Fiber Internet' } })
  const elevatorType = await prisma.equipmentType.findFirst({ where: { nameEn: 'Elevator' } })

  const furnishedType = await prisma.functionalityType.findFirst({ where: { nameEn: 'Furnished' } })
  const seaViewType = await prisma.functionalityType.findFirst({ where: { nameEn: 'Sea View' } })
  const brightType = await prisma.functionalityType.findFirst({ where: { nameEn: 'Bright' } })

  const schoolType = await prisma.nearbyType.findFirst({ where: { nameEn: 'School' } })
  const hospitalType = await prisma.nearbyType.findFirst({ where: { nameEn: 'Hospital' } })
  const supermarketType = await prisma.nearbyType.findFirst({ where: { nameEn: 'Supermarket' } })

  // Sample Estates
  const estates = [
    {
      titleFr: 'Villa de luxe à Hydra',
      titleAr: 'فيلا فاخرة بحيدرة',
      titleEn: 'Luxury Villa in Hydra',
      descriptionFr: 'Magnifique villa moderne avec piscine et jardin spacieux. Située dans le quartier prestigieux d\'Hydra, cette villa offre un cadre de vie exceptionnel avec vue panoramique sur la baie d\'Alger.',
      descriptionAr: 'فيلا حديثة رائعة مع مسبح وحديقة واسعة. تقع في حي حيدرة الراقي وتقدم بيئة معيشة استثنائية مع إطلالة بحرية.',
      descriptionEn: 'Stunning modern villa with pool and spacious garden. Located in the prestigious Hydra neighborhood, this villa offers an exceptional living environment with panoramic views of the Bay of Algiers.',
      slug: slugify('Villa de luxe à Hydra'),
      categoryId: villaCat?.id || '',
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
      categoryId: appCat?.id || '',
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
      descriptionFr: 'Charmant studio entièrement meublé et équipé au cœur d\'Alger Centre. Parfait pour étudiant ou jeune professionnel. Meublé avec goût, climatisé, internet fibre.',
      descriptionAr: 'استوديو ساحر مفروش بالكامل ومجهز في قلب وسط الجزائر. مثالي لطالب أو محترف شاب.',
      descriptionEn: 'Charming fully furnished and equipped studio in the heart of downtown Algiers. Perfect for students or young professionals.',
      slug: slugify('Studio meublé centre-ville'),
      categoryId: studioCat?.id || '',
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
      descriptionFr: 'Excellent local commercial sur le boulevard principal d\'Oran. Idéal pour boutique, pharmacy ou cabinet médical. Fort trafic piéton.',
      descriptionAr: 'محل تجاري ممتاز على الشارع الرئيسي لوهران. مثالي لمتجر أو صيدلية أو عيادة طبية.',
      descriptionEn: 'Excellent commercial space on the main boulevard of Oran. Ideal for boutique, pharmacy or medical office.',
      slug: slugify('Local commercial Oran'),
      categoryId: localCat?.id || '',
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
      descriptionFr: 'Espace de bureau professionnel dans le quartier des affiances d\'Alger. Climatisé, sécurisé 24h/24, avec place de parking.',
      descriptionAr: 'مساحة مكتبية احترافية في حي الأعمال بالجزائر. مكيفة، آمنة 24 ساعة، مع موقف سيارات.',
      descriptionEn: 'Professional office space in the business district of Algiers. Air-conditioned, 24/7 security, with parking space.',
      slug: slugify('Bureau moderne Algiers'),
      categoryId: bureauCat?.id || '',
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
      descriptionFr: 'Grand terrain constructible avec vue mer à Tipasa. Documents réguliers, titre foncier disponible. Idéal pour villa ou résidence.',
      descriptionAr: 'أرض بناء كبيرة مع إطلالة بحرية في تيبازة. الوثائق منتظمة، سند الملكية متوفر. مثالية لفيلا أو مبنى سكني.',
      descriptionEn: 'Large buildable land with sea view in Tipaza. Regular documents, land title available. Ideal for villa or residence.',
      slug: slugify('Terrain constructible Tipaza'),
      categoryId: terrainCat?.id || '',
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
      update: {},
      create: estate as any,
    })

    // Attach some equipment
    if (climType) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: climType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: climType.id },
      }).catch(() => {})
    }
    if (internetType && estate.categoryId !== terrainCat?.id) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: internetType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: internetType.id },
      }).catch(() => {})
    }
    if (parkingType && estate.categoryId === villaCat?.id) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: parkingType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: parkingType.id },
      }).catch(() => {})
    }
    if (poolType && estate.categoryId === villaCat?.id) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: poolType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: poolType.id },
      }).catch(() => {})
    }
    if (gardenType && estate.categoryId === villaCat?.id) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: gardenType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: gardenType.id },
      }).catch(() => {})
    }
    if (elevatorType && (estate.categoryId === appCat?.id || estate.categoryId === bureauCat?.id)) {
      await prisma.estateEquipment.upsert({
        where: { estateId_equipmentTypeId: { estateId: created.id, equipmentTypeId: elevatorType.id } },
        update: {},
        create: { estateId: created.id, equipmentTypeId: elevatorType.id },
      }).catch(() => {})
    }

    // Attach some functionalities
    if (furnishedType && estate.categoryId === studioCat?.id) {
      await prisma.estateFunctionality.upsert({
        where: { estateId_functionalityTypeId: { estateId: created.id, functionalityTypeId: furnishedType.id } },
        update: {},
        create: { estateId: created.id, functionalityTypeId: furnishedType.id },
      }).catch(() => {})
    }
    if (seaViewType && (estate.categoryId === villaCat?.id || estate.categoryId === terrainCat?.id)) {
      await prisma.estateFunctionality.upsert({
        where: { estateId_functionalityTypeId: { estateId: created.id, functionalityTypeId: seaViewType.id } },
        update: {},
        create: { estateId: created.id, functionalityTypeId: seaViewType.id },
      }).catch(() => {})
    }
    if (brightType) {
      await prisma.estateFunctionality.upsert({
        where: { estateId_functionalityTypeId: { estateId: created.id, functionalityTypeId: brightType.id } },
        update: {},
        create: { estateId: created.id, functionalityTypeId: brightType.id },
      }).catch(() => {})
    }

    // Attach some nearby places
    if (schoolType) {
      await prisma.estateNearby.upsert({
        where: { estateId_nearbyTypeId: { estateId: created.id, nearbyTypeId: schoolType.id } },
        update: { distance: '500m' },
        create: { estateId: created.id, nearbyTypeId: schoolType.id, distance: '500m' },
      }).catch(() => {})
    }
    if (supermarketType) {
      await prisma.estateNearby.upsert({
        where: { estateId_nearbyTypeId: { estateId: created.id, nearbyTypeId: supermarketType.id } },
        update: { distance: '300m' },
        create: { estateId: created.id, nearbyTypeId: supermarketType.id, distance: '300m' },
      }).catch(() => {})
    }
    if (hospitalType && estate.categoryId === villaCat?.id) {
      await prisma.estateNearby.upsert({
        where: { estateId_nearbyTypeId: { estateId: created.id, nearbyTypeId: hospitalType.id } },
        update: { distance: '2km' },
        create: { estateId: created.id, nearbyTypeId: hospitalType.id, distance: '2km' },
      }).catch(() => {})
    }
  }

  // Site settings
  const settings = [
    { key: 'agency_name', value: 'ImmoPro' },
    { key: 'agency_phone', value: '+213 555 000 000' },
    { key: 'agency_whatsapp', value: '+213 555 000 000' },
    { key: 'agency_email', value: 'contact@immopro.dz' },
    { key: 'agency_address', value: 'Alger, Algérie' },
    { key: 'agency_facebook', value: 'https://facebook.com/immopro' },
    { key: 'agency_instagram', value: 'https://instagram.com/immopro' },
    { key: 'default_commission_rate', value: '3' },
  ]
  for (const s of settings) {
    await prisma.siteSettings.upsert({
      where: { key: s.key },
      update: {},
      create: { ...s, updatedAt: new Date() },
    })
  }

  console.log('✅ Seed complete!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
