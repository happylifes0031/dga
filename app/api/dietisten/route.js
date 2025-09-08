import prisma from '../../../lib/db.js';

export async function GET() {
  const all = await prisma.dietist.findMany({ orderBy: { id: 'asc' } });
  return Response.json(all);
}
