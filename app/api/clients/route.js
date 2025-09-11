// app/api/clients/route.js
import prisma from '../../../lib/db.js';

// GET /api/clients?dietistId=1  -> lijst cliënten (optioneel filter)
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const dietistIdParam = searchParams.get('dietistId');

  let where = {};
  if (dietistIdParam) {
    const dietistId = Number(dietistIdParam);
    if (!Number.isNaN(dietistId)) where.dietistId = dietistId;
  }

  const clients = await prisma.client.findMany({
    where,
    orderBy: { id: 'asc' },
    select: {
      id: true,
      naam: true,
      email: true,
      dietistId: true,
      publicId: true,
      aangemaaktOp: true,
    },
  });

  return Response.json(clients);
}

// POST /api/clients  -> nieuwe cliënt
// body: { naam, email?, dietistId }
export async function POST(req) {
  const body = await req.json();
  const naam = (body?.naam || '').trim();
  const dietistId = Number(body?.dietistId);

  if (!naam || Number.isNaN(dietistId)) {
    return new Response('naam en/of dietistId ontbreekt of ongeldig', { status: 400 });
  }

  const client = await prisma.client.create({
    data: {
      naam,
      email: body?.email ?? null,
      dietistId,
      publicId: crypto.randomUUID(),
    },
    select: {
      id: true,
      naam: true,
      email: true,
      dietistId: true,
      publicId: true,
      aangemaaktOp: true,
    },
  });

  return Response.json(client, { status: 201 });
}
