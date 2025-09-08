import prisma from '../../../../lib/db.js';

export async function PUT(req, ctx) {
  const { id } = await ctx.params;
  const body = await req.json();

  const data = {
    ...(body.titel !== undefined ? { titel: body.titel } : {}),
    ...(body.start ? { start: new Date(body.start) } : {}),
    ...(body.einde ? { einde: new Date(body.einde) } : {}),
    ...(body.clientId ? { clientId: Number(body.clientId) } : {}),
    ...(body.dietistId ? { dietistId: Number(body.dietistId) } : {}),
    ...(body.locatie !== undefined ? { locatie: body.locatie } : {}),
    ...(body.notities !== undefined ? { notities: body.notities } : {}),
    ...(body.herinneringMinuten !== undefined
      ? { herinneringMinuten: Number(body.herinneringMinuten) }
      : {}),
  };

  const appt = await prisma.afspraak.update({ where: { id: Number(id) }, data });
  return Response.json(appt);
}

export async function DELETE(_req, ctx) {
  const { id } = await ctx.params;
  await prisma.afspraak.delete({ where: { id: Number(id) } });
  return new Response(null, { status: 204 });
}
