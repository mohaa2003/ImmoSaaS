// prisma/seed.ts
import { PrismaClient, TransactionType, EstateStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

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
    { nameFr: 'Surface', nameAr: 'المساحة', nameEn: 'Surface', unit: 'm²' },
    { nameFr: 'Nombre de pièces', nameAr: 'عدد الغرف', nameEn: 'Rooms', unit: null },
    { nameFr: 'Chambres', nameAr: 'غرف النوم', nameEn: 'Bedrooms', unit: null },
    { nameFr: 'Salles de bain', nameAr: 'الحمامات', nameEn: 'Bathrooms', unit: null },
    { nameFr: 'Étage', nameAr: 'الطابق', nameEn: 'Floor', unit: null },
    { nameFr: 'Nombre d\'étages', nameAr: 'عدد الطوابق', nameEn: 'Total Floors', unit: null },
    { nameFr: 'Année de construction', nameAr: 'سنة البناء', nameEn: 'Year Built', unit: null },
  ]
  for (const pt of propertyTypes) {
    await prisma.propertyType.create({ data: pt }).catch(() => {})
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
    await prisma.equipmentType.create({ data: eq }).catch(() => {})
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
    await prisma.functionalityType.create({ data: fn }).catch(() => {})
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
    await prisma.nearbyType.create({ data: nt }).catch(() => {})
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
    await prisma.legalPaperType.create({ data: lp }).catch(() => {})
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
