import prisma from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const dietistId = searchParams.get('dietistId');
  const q = searchParams.get('q');

  const where = {};
  if (dietistId) where.dietistId = Number(dietistId);
  if (q) where.naam = { contains: q, mode: 'insensitive' };

  const items = await prisma.client.findMany({
    where,
    orderBy: { id: 'asc' },
    select: { id: true, naam: true, email: true, fotoUrl: true, dietistId: true },
  });
  return Response.json(items);
}

export async function POST(req) {
  const body = await req.json();
  const data = {
    naam: body.naam?.trim() || 'Nieuwe cliënt',
    email: body.email || null,
    telefoon: body.telefoon || null,
    geboortedatum: body.geboortedatum ? new Date(body.geboortedatum) : null,
    geslacht: body.geslacht || 'ONBEKEND',
    adres: body.adres || null,
    notities: body.notities || null,
    dietistId: Number(body.dietistId || 1),
  };
  const c = await prisma.client.create({ data });
  return Response.json(c, { status: 201 });
}
