import { NextRequest, NextResponse } from 'next/server'

const MAX_FILE_SIZE = 8 * 1024 * 1024 // 8MB per file
const MAX_FILES = 15
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 })
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json({ error: `Maximum ${MAX_FILES} images autorisées` }, { status: 400 })
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json({ error: 'Service d\'upload non configuré' }, { status: 500 })
    }

    const results: Array<{ url: string; publicId: string; width: number; height: number }> = []
    const errors: string[] = []

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: taille maximale ${MAX_FILE_SIZE / 1024 / 1024}MB`)
        continue
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: type non autorisé (${file.type})`)
        continue
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`

      const timestamp = Math.round(Date.now() / 1000)
      const crypto = await import('crypto')
      const signature = crypto
        .createHash('sha1')
        .update(`folder=immopro&timestamp=${timestamp}${apiSecret}`)
        .digest('hex')

      const uploadData = new FormData()
      uploadData.append('file', base64)
      uploadData.append('api_key', apiKey)
      uploadData.append('timestamp', String(timestamp))
      uploadData.append('signature', signature)
      uploadData.append('folder', 'immopro')

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: uploadData }
      )

      if (!response.ok) {
        errors.push(`${file.name}: échec de l'upload`)
        continue
      }

      const data = await response.json()
      results.push({
        url: data.secure_url,
        publicId: data.public_id,
        width: data.width,
        height: data.height,
      })
    }

    console.log(`[upload/public] ${results.length} files uploaded, ${errors.length} errors`)

    return NextResponse.json({ files: results, errors })
  } catch (error) {
    console.error('[upload/public] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
