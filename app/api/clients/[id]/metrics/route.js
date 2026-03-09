const BACKEND_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

export async function POST(request, { params }) {
  const { id } = await params;
  const body = await request.json();

  const response = await fetch(`${BACKEND_BASE}/clients/${id}/metrics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await response.json();

  return Response.json(data, { status: response.status });
}
