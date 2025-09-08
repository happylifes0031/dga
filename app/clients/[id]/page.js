'use client';

import { useEffect, useState } from 'react';

export default function ClientDetail({ params }) {
  const id = Number(params.id);
  const [c, setC] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch(`/api/clients/${id}`);
    if (res.ok) setC(await res.json());
  }
  useEffect(() => { load(); }, [id]);

  function onChange(field, value) {
    setC((prev) => ({ ...prev, [field]: value }));
  }

  async function save() {
    setSaving(true);
    await fetch(`/api/clients/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naam: c.naam, email: c.email, telefoon: c.telefoon,
        adres: c.adres, notities: c.notities, geslacht: c.geslacht,
        geboortedatum: c.geboortedatum ? c.geboortedatum : null,
        dietistId: c.dietistId
      }),
    });
    setSaving(false);
    load();
  }

  async function uploadPhoto(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      await fetch(`/api/clients/${id}/photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: reader.result }),
      });
      load();
    };
    reader.readAsDataURL(file);
  }

  // Metingen
  const [m, setM] = useState({ lengteCm: '', gewichtKg: '' });
  async function addMeting() {
    await fetch(`/api/clients/${id}/metrics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lengteCm: m.lengteCm ? Number(m.lengteCm) : null,
        gewichtKg: m.gewichtKg ? Number(m.gewichtKg) : null,
      }),
    });
    setM({ lengteCm: '', gewichtKg: '' });
    load();
  }

  if (!c) return <div>Laden…</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">#{c.id} {c.naam}</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="select" onClick={save} disabled={saving}>
            {saving ? 'Opslaan…' : 'Opslaan'}
          </button>
        </div>
      </div>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <img src={c.fotoUrl || '/images/avatar-placeholder.svg'} alt="" className="avatar avatar--xl" />
          <div style={{ marginTop: 8 }}>
            <label className="select" style={{ display: 'inline-block', cursor: 'pointer' }}>
              Profielfoto kiezen
              <input type="file" accept="image/*" style={{ display: 'none' }}
                onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])}/>
            </label>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <div className="grid-2">
            <div>
              <label>Naam</label>
              <input className="select" value={c.naam || ''} onChange={(e) => onChange('naam', e.target.value)} />
            </div>
            <div>
              <label>E-mail</label>
              <input className="select" value={c.email || ''} onChange={(e) => onChange('email', e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label>Telefoon</label>
              <input className="select" value={c.telefoon || ''} onChange={(e) => onChange('telefoon', e.target.value)} />
            </div>
            <div>
              <label>Geboortedatum</label>
              <input type="date" className="select"
                value={c.geboortedatum ? c.geboortedatum.substring(0,10) : ''}
                onChange={(e) => onChange('geboortedatum', e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label>Geslacht</label>
              <select className="select" value={c.geslacht || 'ONBEKEND'}
                onChange={(e) => onChange('geslacht', e.target.value)}>
                <option>MAN</option><option>VROUW</option><option>OVERIG</option><option>ONBEKEND</option>
              </select>
            </div>
            <div>
              <label>DietistId</label>
              <input className="select" type="number" value={c.dietistId || 1}
                onChange={(e) => onChange('dietistId', Number(e.target.value))} />
            </div>
          </div>

          <div>
            <label>Adres</label>
            <input className="select" value={c.adres || ''} onChange={(e) => onChange('adres', e.target.value)} />
          </div>

          <div>
            <label>Notities</label>
            <textarea className="select" rows={5} value={c.notities || ''} onChange={(e) => onChange('notities', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Metingen</h3>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div>
            <label>Lengte (cm)</label>
            <input className="select" value={m.lengteCm} onChange={(e) => setM({ ...m, lengteCm: e.target.value })} />
          </div>
          <div>
            <label>Gewicht (kg)</label>
            <input className="select" value={m.gewichtKg} onChange={(e) => setM({ ...m, gewichtKg: e.target.value })} />
          </div>
        </div>
        <button className="select" onClick={addMeting}>Meting toevoegen</button>

        <div style={{ marginTop: 14, overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr><th>Datum</th><th>Lengte (cm)</th><th>Gewicht (kg)</th><th>BMI</th></tr>
            </thead>
            <tbody>
              {c.meningen?.length === 0 && (
                <tr><td colSpan={4} style={{ color: 'var(--muted)' }}>Nog geen metingen.</td></tr>
              )}
              {c.metinge?.map?.(() => null)}
              {c.metingen?.map((x) => (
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
