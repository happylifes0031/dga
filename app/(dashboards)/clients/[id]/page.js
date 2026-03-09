'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, use } from 'react';
import '../../../styling/clients.css';

export default function ClientPage({ params }) {
  const { id } = use(params);
  const [client, setClient] = useState(null);
  const [saving, setSaving] = useState(false);
  const [nieuwMeting, setNieuwMeting] = useState({ lengteCm: '', gewichtKg: '' });

  const refresh = useCallback(async () => {
    const res = await fetch(`http://localhost:8000/clients_with_measurements?clientId=${id}`, { cache: 'no-store' });
    const data = await res.json();

    if (res.ok) {
      const baseClient = Array.isArray(data?.clients) ? data.clients[0] ?? null : null;
      const metingen = (Array.isArray(data?.bioimpedance_measurements) ? data.bioimpedance_measurements : []).map((item) => ({
        id: item.id,
        datum: item.measurement_date,
        lengteCm: null,
        gewichtKg: item.weight_kg,
        bmi: item.bmi,
      }));

      setClient(
        baseClient
          ? {
              ...baseClient,
              phone: baseClient.phone ?? '',
              metingen,
            }
          : null
      );
    }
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

  if (!client) return <div style={{ padding: 24 }}>Laden…</div>;

  return (
    <div className="page-wrapper">
      <div className="container" style={{ padding: '24px 16px 40px' }}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <div>
              <Link href="/clients" className="backlink">← Terug naar overzicht</Link>
              <h1 className="page-title" style={{ textAlign: 'left', marginTop: 12 }}>
                {client.name}
              </h1>
              <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
                Cliëntnummer #{client.id} · Diëtist {client.dietistId}
              </p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button className="select" onClick={save} disabled={saving}>
                {saving ? 'Opslaan…' : 'Opslaan'}
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '280px minmax(0, 1fr)' }}>
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="card">
              <div style={{ display: 'grid', justifyItems: 'center', gap: 14 }}>
                <img
                  src={client.photoUrl || '/images/avatar-placeholder.svg'}
                  alt=""
                  className="avatar avatar--xl"
                />
                <label className="select" style={{ display: 'inline-block', cursor: 'pointer', width: '100%', textAlign: 'center' }}>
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

            <div className="card">
              <h3 style={{ margin: 0 }}>Samenvatting</h3>
              <div>
                <label>Geboortedatum</label>
                <div>{client.dateOfBirth ? client.dateOfBirth.substring(0, 10) : 'Niet ingevuld'}</div>
              </div>
              <div>
                <label>Geslacht</label>
                <div>{client.gender || 'Onbekend'}</div>
              </div>
              <div>
                <label>E-mail</label>
                <div>{client.email || 'Niet ingevuld'}</div>
              </div>
              <div>
                <label>Telefoon</label>
                <div>{client.phone || 'Niet ingevuld'}</div>
              </div>
              <div>
                <label>Laatste BMI</label>
                <div>{client.metingen?.[0]?.bmi ?? 'Nog geen meting'}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            <div className="card">
              <h2 style={{ margin: 0 }}>Persoonsgegevens</h2>
              <div className="grid-2" style={{ marginBottom: 0 }}>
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
            </div>

            <div className="card">
              <h2 style={{ margin: 0 }}>Notities</h2>
              <textarea
                className="select"
                rows={6}
                value={client.notes || ''}
                onChange={(e) => update('notes', e.target.value)}
                placeholder="Voeg hier observaties of aandachtspunten toe"
              />
            </div>

            <div className="card">
              <h2 style={{ margin: 0 }}>Metingen</h2>

              <div className="grid-2" style={{ marginBottom: 0 }}>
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

              <div style={{ textAlign: 'right' }}>
                <button className="select" onClick={addMeting}>Meting toevoegen</button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Datum</th>
                      <th>Lengte (cm)</th>
                      <th>Gewicht (kg)</th>
                      <th>BMI</th>
                    </tr>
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
        </div>
      </div>
    </div>
  );
}
