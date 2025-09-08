import prisma from '@/lib/db';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

export async function POST(req, { params }) {
  const id = Number(params.id);
  const body = await req.json();
  const dataUrl = body.imageBase64 || '';

  const match = dataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!match) return new Response('Ongeldige afbeelding', { status: 400 });

  const ext = match[1].toLowerCase(); // jpg/png/webp
  const buffer = Buffer.from(match[2], 'base64');

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'clients');
  fs.mkdirSync(uploadDir, { recursive: true });

  const filename = `${id}.${ext}`;
  const filepath = path.join(uploadDir, filename);
  fs.writeFileSync(filepath, buffer);

  const url = `/uploads/clients/${filename}?ts=${Date.now()}`;

  await prisma.client.update({
    where: { id },
    data: { fotoUrl: url },
  });

  return Response.json({ url });
}
