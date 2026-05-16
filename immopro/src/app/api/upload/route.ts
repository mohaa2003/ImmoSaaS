import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get('file') as File;

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  // Convert to base64 for Cloudinary
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 500 });
  }

  // Cloudinary upload via REST API
  const timestamp = Math.round(Date.now() / 1000);
  const crypto = await import('crypto');
  const signature = crypto
    .createHash('sha1')
    .update(`folder=immopro&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');

  const uploadData = new FormData();
  uploadData.append('file', base64);
  uploadData.append('api_key', apiKey);
  uploadData.append('timestamp', String(timestamp));
  uploadData.append('signature', signature);
  uploadData.append('folder', 'immopro');

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: uploadData }
  );

  if (!response.ok) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }

  const data = await response.json();
  return NextResponse.json({
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
  });
}
