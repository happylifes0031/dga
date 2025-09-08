import prisma from '@/lib/db';

export async function GET(_req, { params }) {
  const id = Number(params.id);
  const client = await prisma.client.findUnique({
    where: { id },
    include: { metingen: { orderBy: { datum: 'desc' } } },
  });
  if (!client) return new Response('Niet gevonden', { status: 404 });
  return Response.json(client);
}

export async function PUT(req, { params }) {
  const id = Number(params.id);
  const body = await req.json();

  const data = {
    ...(body.naam !== undefined ? { naam: body.naam } : {}),
    ...(body.email !== undefined ? { email: body.email || null } : {}),
    ...(body.telefoon !== undefined ? { telefoon: body.telefoon || null } : {}),
    ...(body.adres !== undefined ? { adres: body.adres || null } : {}),
    ...(body.notities !== undefined ? { notities: body.notities || null } : {}),
    ...(body.geslacht !== undefined ? { geslacht: body.geslacht } : {}),
    ...(body.geboortedatum !== undefined
      ? { geboortedatum: body.geboortedatum ? new Date(body.geboortedatum) : null }
      : {}),
    ...(body.dietistId !== undefined ? { dietistId: Number(body.dietistId) } : {}),
  };

  const updated = await prisma.client.update({ where: { id }, data });
  return Response.json(updated);
}

export async function DELETE(_req, { params }) {
  const id = Number(params.id);
  await prisma.meting.deleteMany({ where: { clientId: id } });
  await prisma.client.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
