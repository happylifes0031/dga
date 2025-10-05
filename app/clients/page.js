// app/clients/page.js
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../components/header';
import '../styling/globals.css';

export default function ClientsPage() {
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ naam: '', email: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('http://localhost:8000/clients', { cache: 'no-store' });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setList(data);
    } catch (e) {
      setErr('Kon cliënten niet laden.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);


  async function createClient(e) {
    e.preventDefault();
    if (!form.naam.trim()) return;
    setSaving(true);
    setErr('');
    try {
      const res = await fetch('http://localhost:8000/clients', {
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
      setErr('Opslaan mislukt.');
    } finally {
      setSaving(false);
    }
  }

  
  return (
    <html>
      <body>
          <div className='page-wrapper'>
            <Header />
              <div className='container'>


                {/* Lijst */}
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
                            <tr key={c.id}>
                              <td>#{c.id}</td>
                              <td>{c.name}</td>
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
                          className=""
                          value={form.naam}
                          onChange={(e) => setForm({ ...form, naam: e.target.value })}
                          placeholder="Voor- en achternaam"
                          required
                        />
                        <label>E-mail (optioneel)</label>
                        <input
                          type="email"
                          className=""
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="naam@voorbeeld.nl"
                        />
                      </div>
                      <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                        <button className="" type="submit" disabled={saving}>
                          {saving ? 'Toevoegen…' : 'Toevoegen'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
        </body>
      </html>
  );
}