// src/lib/email.ts
// Uses Resend API — works on Vercel (no SMTP port blocking)
// Fallback to nodemailer for local development

async function sendViaResend(to: string, subject: string, html: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'ImmoPro <onboarding@resend.dev>',
      to,
      subject,
      html,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Resend error: ${err}`)
  }
}

async function sendViaNodemailer(to: string, subject: string, html: string) {
  const nodemailer = await import('nodemailer')
  const transporter = nodemailer.default.createTransport({
    host: process.env.EMAIL_HOST || process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_PORT || process.env.EMAIL_SERVER_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_PASS || process.env.EMAIL_SERVER_PASSWORD,
    },
  })
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  })
}

async function sendEmail(to: string, subject: string, html: string) {
  if (!to) return

  try {
    if (process.env.RESEND_API_KEY) {
      await sendViaResend(to, subject, html)
    } else {
      await sendViaNodemailer(to, subject, html)
    }
  } catch (error) {
    console.error('[email] Failed to send:', error)
  }
}

export async function sendNewOrderNotification({
  name, whatsapp, estateTitle, estateId,
}: {
  name: string; whatsapp: string; estateTitle: string; estateId: string
}) {
  const siteUrl = process.env.NEXTAUTH_URL || ''
  await sendEmail(
    process.env.ADMIN_EMAIL || process.env.EMAIL_ADMIN || '',
    `🔔 Nouvelle demande d'appel - ${estateTitle}`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#2b6955;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h1 style="margin:0;font-size:20px">Nouvelle demande d'appel</h1>
      </div>
      <div style="background:#f9f9f9;padding:20px;border-radius:0 0 8px 8px">
        <p><strong>Bien :</strong> ${estateTitle}</p>
        <p><strong>Client :</strong> ${name}</p>
        <p><strong>WhatsApp :</strong> ${whatsapp}</p>
        <a href="${siteUrl}/admin/orders"
           style="display:inline-block;background:#2b6955;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;margin-top:10px">
          Voir dans l'admin
        </a>
      </div>
    </div>`
  )
}

export async function sendNewDemandNotification({
  name, whatsapp, description,
}: {
  name: string; whatsapp: string; description: string
}) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_ADMIN
  const siteUrl = process.env.NEXTAUTH_URL || ''
  await sendEmail(
    adminEmail || '',
    `Nouvelle demande de ${name}`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#2b6955;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h1 style="margin:0;font-size:20px">Nouvelle demande speciale</h1>
      </div>
      <div style="background:#f9f9f9;padding:20px;border-radius:0 0 8px 8px">
        <p><strong>Nom :</strong> ${name}</p>
        <p><strong>WhatsApp :</strong> ${whatsapp}</p>
        <p><strong>Recherche :</strong> ${description}</p>
        <a href="${siteUrl}/admin/demands"
           style="display:inline-block;background:#2b6955;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;margin-top:10px">
          Voir dans l'admin
        </a>
      </div>
    </div>`
  )
}

export async function sendNewSaleNotification({
  estateTitle, salePrice, clientName,
}: {
  estateTitle: string; salePrice: number; clientName: string
}) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_ADMIN
  const siteUrl = process.env.NEXTAUTH_URL || ''
  await sendEmail(
    adminEmail || '',
    `Nouvelle vente enregistree - ${estateTitle}`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#2b6955;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h1 style="margin:0;font-size:20px">Nouvelle vente</h1>
      </div>
      <div style="background:#f9f9f9;padding:20px;border-radius:0 0 8px 8px">
        <p><strong>Bien :</strong> ${estateTitle}</p>
        <p><strong>Client :</strong> ${clientName}</p>
        <p><strong>Prix de vente :</strong> ${salePrice.toLocaleString('fr-DZ')} DA</p>
        <a href="${siteUrl}/admin/sales"
           style="display:inline-block;background:#2b6955;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;margin-top:10px">
          Voir dans l'admin
        </a>
      </div>
    </div>`
  )
}

export async function sendOrderConfirmation({
  name, whatsapp, estateTitle,
}: {
  name: string; whatsapp: string; estateTitle: string
}) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_ADMIN
  await sendEmail(
    adminEmail || '',
    `Confirmation d'appel - ${estateTitle}`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#2b6955;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h1 style="margin:0;font-size:20px">Demande traitee</h1>
      </div>
      <div style="background:#f9f9f9;padding:20px;border-radius:0 0 8px 8px">
        <p>La demande de <strong>${name}</strong> pour le bien <strong>${estateTitle}</strong> a ete traitee.</p>
        <p><strong>WhatsApp :</strong> ${whatsapp}</p>
      </div>
    </div>`
  )
}

export async function sendPropertyRequestNotification({
  ownerName, ownerPhone, title, city, transaction, price,
}: {
  ownerName: string; ownerPhone: string; title: string; city: string; transaction: string; price?: number
}) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_ADMIN
  const siteUrl = process.env.NEXTAUTH_URL || ''
  const txLabel = transaction === 'SALE' ? 'Vente' : 'Location'
  const priceStr = price ? `${price.toLocaleString('fr-DZ')} DA` : 'Non renseigné'
  await sendEmail(
    adminEmail || '',
    `Nouvelle annonce déposée - ${title}`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#2b6955;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h1 style="margin:0;font-size:20px">Nouvelle annonce déposée</h1>
      </div>
      <div style="background:#f9f9f9;padding:20px;border-radius:0 0 8px 8px">
        <p><strong>Bien :</strong> ${title}</p>
        <p><strong>Type :</strong> ${txLabel}</p>
        <p><strong>Ville :</strong> ${city}</p>
        <p><strong>Prix :</strong> ${priceStr}</p>
        <p><strong>Propriétaire :</strong> ${ownerName}</p>
        <p><strong>Téléphone :</strong> ${ownerPhone}</p>
        <a href="${siteUrl}/admin/property-requests"
           style="display:inline-block;background:#2b6955;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;margin-top:10px">
          Traiter la demande
        </a>
      </div>
    </div>`
  )
}
