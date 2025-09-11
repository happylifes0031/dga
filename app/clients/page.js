'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ClientsPage() {
  const router = useRouter();

  const [dietisten, setDietisten] = useState([]);
  const [selectedDietistId, setSelectedDietistId] = useState(null);
  const [clients, setClients] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  async function loadDietisten() {
    const res = await fetch('/api/dietisten', { cache: 'no-store' });
    const list = await res.json();
    setDietisten(list);
    if (!selectedDietistId && list.length) setSelectedDietistId(list[0].id);
  }

  async function loadClients(dietistId) {
    if (!dietistId) { setClients([]); return; }
    setLoading(true);
    const res = await fetch(`/api/clients?dietistId=${dietistId}`, { cache: 'no-store' });
    setClients(await res.json());
    setLoading(false);
  }

  useEffect(() => { loadDietisten(); }, []);
  useEffect(() => { loadClients(selectedDietistId); }, [selectedDietistId]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter(c =>
      (c.naam || '').toLowerCase().includes(term) ||
      (c.email || '').toLowerCase().includes(term) ||
      String(c.id).includes(term)
    );
  }, [q, clients]);

  async function createClient() {
    if (!selectedDietistId) return;
    setCreating(true);
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ naam: 'Nieuwe cliënt', dietistId: selectedDietistId }),
    });
    const created = await res.json();
    setCreating(false);
    router.push(`/clients/${created.id}`);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Cliënten</h1>

        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', alignItems: 'center' }}>
          <input
            className="select"
            placeholder="Zoeken (naam / e-mail / #id)…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ minWidth: 260 }}
          />

          <select
            className="select"
            value={selectedDietistId || ''}
            onChange={(e) => setSelectedDietistId(Number(e.target.value))}
            title="Diëtist"
          >
            {dietisten.map(d => (
              <option key={d.id} value={d.id}>{d.naam}</option>
            ))}
          </select>

          <button
            className="select"
            onClick={createClient}
            disabled={!selectedDietistId || creating}
            style={{ background: 'var(--brand-green)', color: '#fff' }}
          >
            {creating ? 'Aanmaken…' : 'Nieuwe cliënt'}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: 16, color: 'var(--muted)' }}>Laden…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--muted)' }}>Geen cliënten gevonden.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 80 }}>#</th>
                <th>Naam</th>
                <th>E-mail</th>
                <th style={{ width: 220 }}>Aangemaakt</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="table-row-link">
                  <td>
                    <Link href={`/clients/${c.id}`}>#{c.id}</Link>
                  </td>
                  <td>
                    <Link href={`/clients/${c.id}`} className="row-link">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={c.fotoUrl || '/images/avatar-placeholder.svg'}
                          alt=""
                          className="avatar"
                          style={{ width: 28, height: 28 }}
                        />
                        {c.naam}
                      </span>
                    </Link>
                  </td>
                  <td>{c.email || <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                  <td>{new Date(c.aangemaaktOp).toLocaleString('nl-NL')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: 8, color: 'var(--muted)' }}>
        Totaal: {filtered.length} {filtered.length === 1 ? 'cliënt' : 'cliënten'}
      </div>
    </div>
  );
}
