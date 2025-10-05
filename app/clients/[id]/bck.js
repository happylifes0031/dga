// app/clients/[id]/page.js
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, use } from 'react';
import { Header } from '../../components/header';
import '../../styling/globals.css';

export default function ClientPage({ params }) {
  const { id } = use(params);
  const [client, setClient] = useState(null);
  const [saving, setSaving] = useState(false);
  const [nieuwMeting, setNieuwMeting] = useState({ lengteCm: '', gewichtKg: '' });

  const refresh = useCallback(async () => {
    const res = await fetch(`http://localhost:8000/clients?id=${id}`, { cache: 'no-store' });
    const data = await res.json();
    console.log('client data', data);
    if (res.ok) setClient(...data);
  }, [id]);

  useEffect(() => { refresh(); }, [refresh]);

  const update = (field, value) =>
    setClient((prev) => (prev ? { ...prev, [field]: value } : prev));

  async function save() {
    if (!client) return;
    setSaving(true);
    try {
      await fetch(`http://localhost:8000/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: client.name ?? '',
          email: client.email ?? null,
          phone: client.phone ?? null,
          address: client.address ?? null,
          notes: client.notes ?? null,
          gender: client.gender ?? 'ONBEKEND',
          dateOfBirth: client.dateOfBirth || null,
          dietistId: Number(client.dietistId) || null,
        }),
      });
    } finally {
      setSaving(false);
      refresh();
    }
  }

  async function uploadPhoto(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      await fetch(`/api/clients/${id}/photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: reader.result }),
      });
      refresh();
    };
    reader.readAsDataURL(file);
  }

  async function addMeting() {
    await fetch(`/api/clients/${id}/metrics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lengteCm: nieuwMeting.lengteCm ? Number(nieuwMeting.lengteCm) : null,
        gewichtKg: nieuwMeting.gewichtKg ? Number(nieuwMeting.gewichtKg) : null,
      }),
    });
    setNieuwMeting({ lengteCm: '', gewichtKg: '' });
    refresh();
  }

  if (!client) return <html><body><div style={{ padding: 24 }}>Laden…</div></body></html>;

  return (
    <html>
      <body>
        <div className='page-wrapper'>
          <Header />
          <div className='container'>
            <div>
              {/* Header met teruglink */}
              <div className="page-header">
                <Link href="/clients" className="backlink">← Terug naar overzicht</Link>
                <h1 className="page-title">#{client.id} {client.name}</h1>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  <button className="" onClick={save} disabled={saving}>
                    {saving ? 'Opslaan…' : 'Opslaan'}
                  </button>
                </div>
              </div>

              {/* Layout */}
              <div className="grid-2" style={{ alignItems: 'start' }}>
                {/* Gegevenskaart */}
                <div className="card">
                  <div style={{ display: 'grid', gap: 14 }}>
                    <div style={{ textAlign: 'center' }}>
                      <img
                        src={client.photoUrl || '/images/avatar-placeholder.svg'}
                        alt=""
                        className="avatar avatar--xl"
                      />
                      <div style={{ marginTop: 8 }}>
                        <label className="select" style={{ display: 'inline-block', cursor: 'pointer' }}>
                          Profielfoto kiezen
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label>Naam</label>
                      <input className="select" value={client.name || ''} onChange={(e) => update('name', e.target.value)} />
                    </div>

                    <div>
                      <label>E-mail</label>
                      <input className="select" value={client.email || ''} onChange={(e) => update('email', e.target.value)} />
                    </div>

                    <div>
                      <label>Telefoon</label>
                      <input className="select" value={client.phone || ''} onChange={(e) => update('phone', e.target.value)} />
                    </div>

                    <div className="grid-2">
                      <div>
                        <label>Geboortedatum</label>
                        <input
                          type="date"
                          className="select"
                          value={client.dateOfBirth ? client.dateOfBirth.substring(0, 10) : ''}
                          onChange={(e) => update('dateOfBirth', e.target.value)}
                        />
                      </div>
                      <div>
                        <label>Geslacht</label>
                        <select
                          className="select"
                          value={client.gender || 'ONBEKEND'}
                          onChange={(e) => update('gender', e.target.value)}
                        >
                          <option value="MAN">MAN</option>
                          <option value="VROUW">VROUW</option>
                          <option value="OVERIG">OVERIG</option>
                          <option value="ONBEKEND">ONBEKEND</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label>Diëtist-ID</label>
                      <input
                        className="select"
                        type="number"
                        value={client.dietistId ?? ''}
                        onChange={(e) => update('dietistId', Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <label>Adres</label>
                      <input className="select" value={client.address || ''} onChange={(e) => update('address', e.target.value)} />
                    </div>

                    <div>
                      <label>Notities</label>
                      <textarea className="select" rows={6} value={client.notes || ''} onChange={(e) => update('notes', e.target.value)} />
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <button className="select" onClick={save} disabled={saving}>
                        {saving ? 'Opslaan…' : 'Opslaan'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metingenkaart */}
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Metingen</h3>

                  <div className="grid-2" style={{ marginBottom: 10 }}>
                    <div>
                      <label>Lengte (cm)</label>
                      <input
                        className="select"
                        inputMode="numeric"
                        value={nieuwMeting.lengteCm}
                        onChange={(e) => setNieuwMeting({ ...nieuwMeting, lengteCm: e.target.value })}
                      />
                    </div>
                    <div>
                      <label>Gewicht (kg)</label>
                      <input
                        className="select"
                        inputMode="numeric"
                        value={nieuwMeting.gewichtKg}
                        onChange={(e) => setNieuwMeting({ ...nieuwMeting, gewichtKg: e.target.value })}
                      />
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', marginBottom: 12 }}>
                    <button className="select" onClick={addMeting}>Meting toevoegen</button>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="table">
                      <thead>
                        <tr><th>Datum</th><th>Lengte (cm)</th><th>Gewicht (kg)</th><th>BMI</th></tr>
                      </thead>
                      <tbody>
                        {(!client.metingen || client.metingen.length === 0) && (
                          <tr><td colSpan={4} style={{ color: 'var(--muted)' }}>Nog geen metingen.</td></tr>
                        )}
                        {client.metingen?.map((x) => (
                          <tr key={x.id}>
                            <td>{new Date(x.datum).toLocaleString('nl-NL')}</td>
                            <td>{x.lengteCm ?? '—'}</td>
                            <td>{x.gewichtKg ?? '—'}</td>
                            <td>{x.bmi ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div style={{ height: 24 }} />
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
