// app/clients/page.js
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../components/header';
import { SelectionDropDown } from '../components/selection-dropdown';
import { CustomRangeSlider } from '../components/customslider';
import '../styling/globals.css';

export default function MealPlanningPage() {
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
                  <h3 style={{ marginTop: 0 }}>Voedingsschema</h3>
                  
                  <SelectionDropDown 
                    arrayContent={[{id:1, name:'Fitness Spiergroei'},{id:2, name:'Nierziekte'}]} 
                    selectedID={1} 
                    selectedMethod={ ()=>{} } 
                    selectTitle={"Select schema"}
                  />

                  {loading && <div style={{ padding: 12 }}>Laden…</div>}
                  {err && <div style={{ padding: 12, color: 'var(--danger, #b00020)' }}>{err}</div>}

                  {!loading && !err && (
                    <div style={{ overflowX: 'auto' }}>
                        <CustomRangeSlider 
                            min={4}
                            max={6}
                            step={0.1}
                            initialLeft={4}
                            initialRight={6}
                        />
                    </div>
                  )}
                </div>

                <div style={{ height: 24 }} />

                {/* Nieuwe cliënt */}
                <div className="card" style={{ marginBottom: 16 }}>
                  <h3 style={{ marginTop: 0 }}>Nieuwe cliënt</h3>

                </div>
              </div>
            </div>
        </body>
      </html>
  );
}