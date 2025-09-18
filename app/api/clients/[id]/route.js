import prisma from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(_req, { params }) {
  const id = Number(params?.id);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Ongeldig id' }, { status: 400 });
  }
  const client = await prisma.client.findUnique({
    where: { id },
    include: { metingen: { orderBy: { datum: 'desc' } } },
  });
  if (!client) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 });
  return NextResponse.json(client);
}

export async function PUT(request, { params }) {
  const id = Number(params?.id);
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Ongeldig id' }, { status: 400 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const updated = await prisma.client.update({
      where: { id },
      data: {
        naam: (body.naam ?? '').trim(),
        email: body.email?.trim() || null,
        telefoon: body.telefoon?.trim() || null,
        adres: body.adres?.trim() || null,
        notities: body.notities?.trim() || null,
        geslacht: body.geslacht ?? 'ONBEKEND',
        geboortedatum: body.geboortedatum ? new Date(body.geboortedatum) : null,
        dietistId: Number.isFinite(Number(body.dietistId)) ? Number(body.dietistId) : null,
      },
      include: { metingen: { orderBy: { datum: 'desc' } } },
    });
    return NextResponse.json({ ok: true, client: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Serverfout' }, { status: 500 });
  }
}
