// app/clients/[id]/page.js
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, use } from 'react';
import { Header } from '../../components/header';
import '../../styling/clients.css';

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
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  <button className="" onClick={save} disabled={saving}>
                    {saving ? 'Opslaan…' : 'Opslaan'}
                  </button>
                </div>
              </div>


              {/* Gegevenskaart */}
              <div className="card">
                <div className='client-personal'>
                  <div className='client-profile-image'>
                    <h1 className="page-title">{client.name}</h1>
                    <div style={{ textAlign: 'center' }}>
                      <img
                        src={client.photoUrl || '/images/avatar-placeholder.svg'}
                        alt=""
                        className="avatar avatar--xl"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label>{client.dateOfBirth.substring(0, 10)}</label>
                  </div>
                  <div>
                    <label>{client.gender}</label>
                  </div>
                
                  <div>
                    <label>{client.email}</label>
                  </div>

                  <div>
                    <label>{client.phone}</label>
                  </div>

                  <div>
                    <label>{client.address} </label>
                  </div>

                </div>
              </div>

              {/* Layout */}
              <div className="grid-2" style={{ alignItems: 'start' }}>

                {/* Metingenkaart */}
                <div className="card">
                  <h4 style={{ marginTop: 0 }}>Medisch beeld:</h4>
                    <div>
                      <label>Diagnose 1: {client.dateOfBirth.substring(0, 10)}</label>
                    </div>
                    <div>
                      <label>Diagnose 2: {client.gender}</label>
                    </div>
                  
                    <div>
                      <label>Medicijn 1: {client.gender}</label>
                    </div>

                    <div>
                      <label>Medicijn 2: {client.gender}</label>
                    </div>

                    <div>
                      <label>Medicijn 3:{client.gender} </label>
                    </div>
                </div>
              </div>


              {/* Metingenkaart */}
              <div className="card">
                <h2 style={{ marginTop: 0 }}>Persoonlijke Meetingen</h2>

                <div style={{ overflowX: 'auto' }}>
                  <div>
                    <div>
                      <span>Datum: 25-05-2505</span>
                      <span>Tijd: 19:13</span>
                    </div>
                    <table className="table-measurements">
                      
                      <thead>
                        <tr>

                          <th>Gewicht (kg)</th>
                          <th>Calorieën (kcal)</th>
                          <th>Eiwitten (g)</th>
                          <th>Vetten (g)</th>
                          <th>Koolhydraten (g)</th>
                          <th>Opmerkingen</th>
                        </tr>
                      </thead>
                      
                      <tbody>
                        {(!client.metingen || client.metingen.length === 0) && (
                          <tr><td colSpan={9} style={{ color: 'var(--muted)' }}>Nog geen metingen.</td></tr>
                        )}
                      </tbody>

                    </table>
                    <br />
                    <table className="table-measurements">

                      <thead>
                        <tr>
                          <th>Water in name (ml)</th>
                          <th>Uren slaap</th>
                          <th>Type sport</th>
                          <th>Sport duur (min)</th>
                          <th>Energie (1/10)</th>
                          <th>Stemming </th>
                          <th>Vetten (g)</th>
                          <th>Koolhydraten (g)</th>
                          <th>Dieet/Voeding Opmerkingen</th>
                          <th>BMI</th>
                        </tr>
                      </thead>
                      
                      <tbody>
                        {(!client.metingen || client.metingen.length === 0) && (
                          <tr><td colSpan={9} style={{ color: 'var(--muted)' }}>Nog geen metingen.</td></tr>
                        )}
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
