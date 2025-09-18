import prisma from '@/lib/db';
import { NextResponse } from 'next/server';

// GET /api/clients → lijst van cliënten (laatste eerst)
export async function GET() {
  try {
    const list = await prisma.client.findMany({
      orderBy: { id: 'desc' },
      select: { id: true, naam: true, email: true, dietistId: true },
    });
    return NextResponse.json(list);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Serverfout' }, { status: 500 });
  }
}

// POST /api/clients → nieuwe cliënt
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { naam, email, dietistId } = body ?? {};

    if (!naam || !naam.trim()) {
      return NextResponse.json({ error: 'Naam is verplicht' }, { status: 400 });
    }

    const created = await prisma.client.create({
      data: {
        naam: naam.trim(),
        email: email?.trim() || null,
        dietistId: Number.isFinite(Number(dietistId)) ? Number(dietistId) : null,
      },
      select: { id: true, naam: true, email: true, dietistId: true },
    });

    return NextResponse.json({ ok: true, client: created });
  } catch (e) {
    console.error(e);
    if (String(e?.message || '').includes('Unique')) {
      return NextResponse.json({ error: 'Email is al in gebruik' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Serverfout' }, { status: 500 });
  }
}
