// app/clients/[id]/page.js
'use client';

import { useCallback, useEffect, useState } from 'react';

export default function ClientPage({ params }) {
  const id = Number(params.id);
  const [client, setClient] = useState(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/clients/${id}`, { cache: 'no-store' });
    if (res.ok) setClient(await res.json());
  }, [id]);

  useEffect(() => { refresh(); }, [refresh]);

  const update = (field, value) => setClient((prev) => ({ ...prev, [field]: value }));

  async function save() {
    if (!client) return;
    setSaving(true);
    await fetch(`/api/clients/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naam: client.naam ?? '',
        email: client.email ?? null,
        telefoon: client.telefoon ?? null,
        adres: client.adres ?? null,
        notities: client.notities ?? null,
        geslacht: client.geslacht ?? 'ONBEKEND',
        geboortedatum: client.geboortedatum || null,
        dietistId: Number(client.dietistId) || null,
      }),
    });
    setSaving(false);
    refresh();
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

  const [nieuwMeting, setNieuwMeting] = useState({ lengteCm: '', gewichtKg: '' });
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

  if (!client) return <div>Laden…</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">#{client.id} {client.naam}</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="select" onClick={save} disabled={saving}>
            {saving ? 'Opslaan…' : 'Opslaan'}
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          {/* bewust <img> gelaten i.v.m. eenvoudige upload/preview; is prima */}
          <img
            src={client.fotoUrl || '/images/avatar-placeholder.svg'}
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

        <div style={{ display: 'grid', gap: 10 }}>
          <div className="grid-2">
            <div>
              <label>Naam</label>
              <input className="select" value={client.naam || ''} onChange={(e) => update('naam', e.target.value)} />
            </div>
            <div>
              <label>E-mail</label>
              <input className="select" value={client.email || ''} onChange={(e) => update('email', e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label>Telefoon</label>
              <input className="select" value={client.telefoon || ''} onChange={(e) => update('telefoon', e.target.value)} />
            </div>
            <div>
              <label>Geboortedatum</label>
              <input
                type="date"
                className="select"
                value={client.geboortedatum ? client.geboortedatum.substring(0, 10) : ''}
                onChange={(e) => update('geboortedatum', e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label>Geslacht</label>
              <select
                className="select"
                value={client.geslacht || 'ONBEKEND'}
                onChange={(e) => update('geslacht', e.target.value)}
              >
                <option value="MAN">MAN</option>
                <option value="VROUW">VROUW</option>
                <option value="OVERIG">OVERIG</option>
                <option value="ONBEKEND">ONBEKEND</option>
              </select>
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
          </div>

          <div>
            <label>Adres</label>
            <input className="select" value={client.adres || ''} onChange={(e) => update('adres', e.target.value)} />
          </div>

          <div>
            <label>Notities</label>
            <textarea className="select" rows={5} value={client.notities || ''} onChange={(e) => update('notities', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Metingen</h3>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div>
            <label>Lengte (cm)</label>
            <input
              className="select"
              value={nieuwMeting.lengteCm}
              onChange={(e) => setNieuwMeting({ ...nieuwMeting, lengteCm: e.target.value })}
            />
          </div>
          <div>
            <label>Gewicht (kg)</label>
            <input
              className="select"
              value={nieuwMeting.gewichtKg}
              onChange={(e) => setNieuwMeting({ ...nieuwMeting, gewichtKg: e.target.value })}
            />
          </div>
        </div>
        <button className="select" onClick={addMeting}>Meting toevoegen</button>

        <div style={{ marginTop: 14, overflowX: 'auto' }}>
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
  );
}
