import prisma from '../../../lib/db.js';

export async function POST(req) {
  const body = await req.json(); // { clientId, antwoorden }
  const saved = await prisma.intakeformulier.create({
    data: {
      clientId: Number(body.clientId),
      antwoorden: body.antwoorden || {},
    },
  });
  return Response.json(saved, { status: 201 });
}
