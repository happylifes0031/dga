'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import '../../styling/clients.css';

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
    <div className="page-wrapper">
      <div className="container" style={{ padding: '24px 16px 40px' }}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
            <div>
              <div className="badge" style={{ marginBottom: 10 }}>Cliënten</div>
              <h1 style={{ margin: 0 }}>Cliëntenoverzicht</h1>
              <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
                Beheer cliënten, open dossiers en voeg snel nieuwe personen toe.
              </p>
            </div>

            <div
              style={{
                minWidth: 180,
                padding: '14px 16px',
                borderRadius: 14,
                background: 'var(--brand-green-3)',
              }}
            >
              <div style={{ color: '#31440c', fontSize: 13, marginBottom: 6 }}>Totaal cliënten</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#223108' }}>{list?.length ?? 0}</div>
            </div>
          </div>
        </div>

        {err && (
          <div className="card" style={{ marginBottom: 16, color: 'var(--danger, #b00020)' }}>
            {err}
          </div>
        )}

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h2 style={{ margin: 0 }}>Overzicht</h2>
              {loading && <span className="badge">Laden…</span>}
            </div>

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
                  {!loading && (!list || list.length === 0) && (
                    <tr>
                      <td colSpan={4} style={{ color: 'var(--muted)' }}>Nog geen cliënten.</td>
                    </tr>
                  )}
                  {list?.map((c) => (
                    <tr key={c.id ?? c.naam}>
                      <td>#{c.id}</td>
                      <td style={{ fontWeight: 600 }}>{c.naam}</td>
                      <td>{c.email || '—'}</td>
                      <td>
                        <Link href={`/clients/${c.id}`} className="backlink">Openen →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h2 style={{ margin: 0 }}>Nieuwe cliënt</h2>
            <p style={{ margin: '0 0 4px', color: 'var(--muted)' }}>
              Voeg een cliënt toe aan de huidige praktijkdatabase.
            </p>

            <form onSubmit={createClient}>
              <div style={{ display: 'grid', gap: 14 }}>
                <div>
                  <label>Naam</label>
                  <input
                    className="select"
                    value={form.naam}
                    onChange={(e) => setForm({ ...form, naam: e.target.value })}
                    placeholder="Voor- en achternaam"
                    required
                  />
                </div>

                <div>
                  <label>E-mail (optioneel)</label>
                  <input
                    className="select"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="naam@voorbeeld.nl"
                  />
                </div>

                <div style={{ textAlign: 'right' }}>
                  <button className="select" type="submit" disabled={saving}>
                    {saving ? 'Toevoegen…' : 'Cliënt toevoegen'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
