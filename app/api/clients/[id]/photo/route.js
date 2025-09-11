import prisma from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(req, { params }) {
  const clientId = Number(params.id);
  const { imageBase64 } = await req.json();
  if (!imageBase64) return new Response('No image', { status: 400 });

  const base64 = imageBase64.split(',').pop(); // strip "data:image/...;base64,"
  const buffer = Buffer.from(base64, 'base64');

  const dir = path.join(process.cwd(), 'public', 'uploads', 'clients');
  await mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `${clientId}.jpg`);
  await writeFile(filePath, buffer);

  const fotoUrl = `/uploads/clients/${clientId}.jpg`;
  await prisma.client.update({ where: { id: clientId }, data: { fotoUrl } });

  return Response.json({ ok: true, fotoUrl });
}
