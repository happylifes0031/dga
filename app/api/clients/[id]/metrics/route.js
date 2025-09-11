import prisma from '@/lib/db';

export async function POST(req, { params }) {
  const clientId = Number(params.id);
  const body = await req.json();
  const lengteCm = body.lengteCm ?? null;
  const gewichtKg = body.gewichtKg ?? null;

  let bmi = null;
  if (lengteCm && gewichtKg) {
    bmi = Number((gewichtKg / ((lengteCm / 100) ** 2)).toFixed(1));
  }

  const meting = await prisma.meting.create({
    data: { clientId, lengteCm, gewichtKg, bmi },
  });

  return Response.json(meting, { status: 201 });
}
