'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
// Verplaats globale CSS-import naar app/layout.js of pages/_app.js
// import '../../styling/globals.css';

export default function ClientsPage() {
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ naam: '', email: '' });
  const [saving, setSaving] = useState(false);

  // TIP: gebruik een env-variabele in plaats van hardcoded localhost:
  // const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';
  const BASE = 'http://localhost:8000';

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await fetch(`${BASE}/clients`, { cache: 'no-store' });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Fout bij laden');
      }
      const data = await res.json();

      // Normaliseer: sommige API's gebruiken 'naam' andere 'name'
      const normalized = (Array.isArray(data) ? data : []).map((item) => ({
        ...item,
        naam: item.naam ?? item.name ?? '',
        id: item.id ?? item.clientId ?? null,
        email: item.email ?? null,
      }));

      setList(normalized);
    } catch (e) {
      // Laat server/error message zien als beschikbaar
      setErr(typeof e === 'string' ? e : e?.message || 'Kon cliënten niet laden.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadWithRetry() {
      await load();

      if (!isActive) {
        return;
      }

      window.setTimeout(() => {
        if (isActive) {
          load();
        }
      }, 1200);
    }

    loadWithRetry();

    return () => {
      isActive = false;
    };
  }, [load]);

  async function createClient(e) {
    e.preventDefault();
    if (!form.naam.trim()) return;
    setSaving(true);
    setErr('');
    try {
      const res = await fetch(`${BASE}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          naam: form.naam.trim(),
          email: form.email?.trim() || null,
          dietistId: 1, // voorlopig 1 diëtist
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Fout bij opslaan');
      }
      setForm({ naam: '', email: '' });
      await load();
    } catch (e) {
      setErr(e?.message || 'Opslaan mislukt.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className='page-wrapper'>
      <div className='container'>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Overzicht</h3>

          {loading && <div style={{ padding: 12 }}>Laden…</div>}
          {err && <div style={{ padding: 12, color: 'var(--danger, #b00020)' }}>{err}</div>}

          {!loading && !err && (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 80 }}>ID</th>
                    <th>Naam</th>
                    <th>E-mail</th>
                    <th style={{ width: 130 }}>Acties</th>
                  </tr>
                </thead>
                <tbody>
                  {(!list || list.length === 0) && (
                    <tr>
                      <td colSpan={4} style={{ color: 'var(--muted)' }}>Nog geen cliënten.</td>
                    </tr>
                  )}
                  {list?.map((c) => (
                    <tr key={c.id ?? c.naam}>
                      <td>#{c.id}</td>
                      <td>{c.naam}</td>
                      <td>{c.email || '—'}</td>
                      <td>
                        <Link href={`/clients/${c.id}`} className="backlink">Openen →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div style={{ height: 24 }} />

        {/* Nieuwe cliënt */}
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0 }}>Nieuwe cliënt</h3>
          <form onSubmit={createClient} className="grid-2" style={{ alignItems: 'end', gap: 12 }}>
            <div className="client-form-wrapper">
              <div className="client-form">
                <label>Naam</label>
                <input
                  value={form.naam}
                  onChange={(e) => setForm({ ...form, naam: e.target.value })}
                  placeholder="Voor- en achternaam"
                  required
                />
                <label>E-mail (optioneel)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="naam@voorbeeld.nl"
                />
              </div>
              <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                <button type="submit" disabled={saving}>
                  {saving ? 'Toevoegen…' : 'Toevoegen'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
