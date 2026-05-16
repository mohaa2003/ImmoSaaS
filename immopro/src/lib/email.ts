// src/lib/email.ts
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
})

export async function sendNewOrderNotification({
  name,
  whatsapp,
  estateTitle,
  estateId,
}: {
  name: string
  whatsapp: string
  estateTitle: string
  estateId: string
}) {
  const adminEmail = process.env.ADMIN_EMAIL
  if (!adminEmail) return

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: adminEmail,
    subject: `🔔 Nouvelle demande d'appel - ${estateTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #2b6955; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Nouvelle demande d'appel</h1>
        </div>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Bien :</strong> ${estateTitle}</p>
          <p><strong>Client :</strong> ${name}</p>
          <p><strong>WhatsApp :</strong> ${whatsapp}</p>
          <p><strong>ID du bien :</strong> ${estateId}</p>
          <a href="${process.env.NEXTAUTH_URL}/admin/orders" 
             style="display: inline-block; background: #2b6955; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; margin-top: 10px;">
            Voir dans le panneau admin
          </a>
        </div>
      </div>
    `,
  })
}

export async function sendNewDemandNotification({
  name,
  whatsapp,
  description,
}: {
  name: string
  whatsapp: string
  description: string
}) {
  const adminEmail = process.env.ADMIN_EMAIL
  if (!adminEmail) return

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: adminEmail,
    subject: `🔔 Nouvelle demande libre de ${name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #2b6955; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 20px;">Nouvelle demande libre</h1>
        </div>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Nom :</strong> ${name}</p>
          <p><strong>WhatsApp :</strong> ${whatsapp}</p>
          <p><strong>Recherche :</strong> ${description}</p>
          <a href="${process.env.NEXTAUTH_URL}/admin/demands"
             style="display: inline-block; background: #2b6955; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; margin-top: 10px;">
            Voir dans le panneau admin
          </a>
        </div>
      </div>
    `,
  })
}
