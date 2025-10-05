// app/clients/page.js
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../components/header';
import '../styling/globals.css';

export default function Voedingsschema() {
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
                <h1>Voedingsadvies</h1>
              </div>
            </div>
        </body>
      </html>
  );
}