import prisma from '@/lib/db';

export async function GET(_req, { params }) {
  const id = Number(params.id);
  const list = await prisma.meting.findMany({
    where: { clientId: id },
    orderBy: { datum: 'desc' },
  });
  return Response.json(list);
}

export async function POST(req, { params }) {
  const id = Number(params.id);
  const body = await req.json();

  const lengte = body.lengteCm ? Number(body.lengteCm) : null;
  const gewicht = body.gewichtKg ? Number(body.gewichtKg) : null;

  let bmi = null;
  if (lengte && gewicht) {
    const m = lengte / 100;
    const value = gewicht / (m * m);
    bmi = Math.round(value * 10) / 10;
  }

  const created = await prisma.meting.create({
    data: {
      clientId: id,
      datum: body.datum ? new Date(body.datum) : new Date(),
      lengteCm: lengte,
      gewichtKg: gewicht,
      bmi,
    },
  });

  return Response.json(created, { status: 201 });
}
