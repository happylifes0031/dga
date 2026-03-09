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
      <div className='page-wrapper'>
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
                  <label>{client.dateOfBirth ? client.dateOfBirth.substring(0, 10) : 'Geen geboortedatum'}</label>
                </div>
                <div>
                  <label>{client.gender}</label>
                </div>
              
                <div>
                  <label>{client.email}</label>
                </div>

                <div>
                  <label>{client.phone || 'Geen telefoonnummer'}</label>
                </div>

              </div>
            </div>

            {/* Layout */}
            <div className="grid-2" style={{ alignItems: 'start' }}>

              {/* Metingenkaart */}
              <div className="card">
                <h4 style={{ marginTop: 0 }}>Medisch beeld:</h4>
                  <div>
                    <label>Diagnose 1: {client.dateOfBirth ? client.dateOfBirth.substring(0, 10) : 'Onbekend'}</label>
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
  );
}
