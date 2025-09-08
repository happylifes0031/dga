import prisma from '../../../lib/db.js';

// GET ?dietistId=1&start=ISO&einde=ISO
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const dietistId = Number(searchParams.get('dietistId') || 0);
  const start = searchParams.get('start');
  const einde = searchParams.get('einde');

  const where = {
    ...(dietistId ? { dietistId } : {}),
    ...(start && einde
      ? { start: { gte: new Date(start) }, einde: { lte: new Date(einde) } }
      : {}),
  };

  const afspraken = await prisma.afspraak.findMany({
    where,
    orderBy: { start: 'asc' },
  });

  return Response.json(afspraken);
}

// POST — maakt een afspraak aan
export async function POST(req) {
  try {
    const body = await req.json();
    const appt = await prisma.afspraak.create({
      data: {
        titel: body.titel,
        start: new Date(body.start),   // <- belangrijk: echte Date
        einde: new Date(body.einde),   // <- belangrijk: echte Date
        clientId: Number(body.clientId),
        dietistId: Number(body.dietistId),
        locatie: body.locatie ?? null,
        notities: body.notities ?? null,
        herinneringMinuten: body.herinneringMinuten ?? null,
      },
    });
    return Response.json(appt, { status: 201 });
  } catch (err) {
    console.error('POST /api/afspraken error:', err);
    return Response.json({ error: String(err?.message ?? err) }, { status: 500 });
  }
}
