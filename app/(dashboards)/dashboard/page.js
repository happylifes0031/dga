'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SelectionDropDown } from '../../components/selection-dropdown';
import '../../styling/globals.css';

const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

function formatDateTime(value) {
  return new Date(value).toLocaleString('nl-NL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AgendaPage() {
  const [dietisten, setDietisten] = useState([]);
  const [selectedDietistId, setSelectedDietistId] = useState('');
  const [clients, setClients] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const loadDietisten = useCallback(async () => {
    const res = await fetch(`${BASE}/dietist`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(await res.text() || 'Kon diëtisten niet laden.');
    }

    const data = await res.json();
    setDietisten(Array.isArray(data) ? data : []);

    if (Array.isArray(data) && data.length > 0) {
      setSelectedDietistId((current) => current || String(data[0].id));
    }
  }, []);

  const loadClients = useCallback(async (dietistId) => {
    if (!dietistId) {
      setClients([]);
      return;
    }

    const res = await fetch(`${BASE}/clients?dietistId=${dietistId}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(await res.text() || 'Kon cliënten niet laden.');
    }

    const data = await res.json();
    setClients(Array.isArray(data) ? data : []);
  }, []);

  const loadEvents = useCallback(async (dietistId) => {
    if (!dietistId) {
      setEvents([]);
      return;
    }

    const res = await fetch(`${BASE}/appointments?dietistId=${dietistId}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(await res.text() || 'Kon afspraken niet laden.');
    }

    const list = await res.json();
    const normalized = (Array.isArray(list) ? list : []).map((event) => ({
      id: event.id,
      title: event.titel,
      start: event.start,
      end: event.einde,
      clientId: event.clientId,
    }));

    normalized.sort((a, b) => new Date(a.start) - new Date(b.start));
    setEvents(normalized);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      setLoading(true);
      setErr('');
      try {
        await loadDietisten();
      } catch (error) {
        if (active) {
          setErr(error?.message || 'Dashboard kon niet laden.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [loadDietisten]);

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      if (!selectedDietistId) {
        setClients([]);
        setEvents([]);
        return;
      }

      setLoading(true);
      setErr('');
      try {
        await Promise.all([
          loadClients(selectedDietistId),
          loadEvents(selectedDietistId),
        ]);
      } catch (error) {
        if (active) {
          setErr(error?.message || 'Dashboardgegevens konden niet laden.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [loadClients, loadEvents, selectedDietistId]);

  const activeDietist = useMemo(
    () => dietisten.find((dietist) => String(dietist.id) === String(selectedDietistId)) || null,
    [dietisten, selectedDietistId]
  );

  return (
    <div className="page-wrapper">
      <div className="container" style={{ padding: '24px 16px 40px' }}>
        <div className="card" style={{ marginBottom: 16, padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="badge" style={{ marginBottom: 10 }}>Dashboard</div>
              <h1 style={{ margin: 0 }}>Agenda-overzicht</h1>
              <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
                Bekijk cliënten en afspraken per diëtist.
              </p>
            </div>

            <SelectionDropDown
              arrayContent={dietisten}
              selectedID={selectedDietistId}
              selectedMethod={setSelectedDietistId}
              selectTitle="Selecteer diëtist"
            />
          </div>
        </div>

        {err && (
          <div className="card" style={{ marginBottom: 16, padding: 16, color: 'var(--danger, #b00020)' }}>
            {err}
          </div>
        )}

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Geselecteerde diëtist</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{activeDietist?.name || 'Geen selectie'}</div>
            <div style={{ marginTop: 6, color: 'var(--muted)' }}>{activeDietist?.email || 'Geen e-mailadres'}</div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Cliënten</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{clients.length}</div>
            <div style={{ marginTop: 6, color: 'var(--muted)' }}>Actieve cliënten voor deze diëtist</div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>Afspraken</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{events.length}</div>
            <div style={{ marginTop: 6, color: 'var(--muted)' }}>Bekende afspraken in de agenda</div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.9fr)' }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Cliënten</h2>
              {loading && <span className="badge">Laden…</span>}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Naam</th>
                    <th>E-mail</th>
                    <th>Actie</th>
                  </tr>
                </thead>
                <tbody>
                  {!loading && clients.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ color: 'var(--muted)' }}>Geen cliënten gevonden voor deze diëtist.</td>
                    </tr>
                  )}
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td>#{client.id}</td>
                      <td>{client.name}</td>
                      <td>{client.email || '—'}</td>
                      <td>
                        <Link href={`/clients/${client.id}`} className="backlink">Openen →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ marginTop: 0, fontSize: 20 }}>Aankomende afspraken</h2>

            <div style={{ display: 'grid', gap: 12 }}>
              {!loading && events.length === 0 && (
                <div style={{ color: 'var(--muted)' }}>Geen afspraken gevonden voor deze diëtist.</div>
              )}

              {events.map((event) => (
                <div
                  key={event.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 14,
                    padding: 14,
                    background: '#fff',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{event.title}</div>
                  <div style={{ marginTop: 6, color: 'var(--muted)' }}>{formatDateTime(event.start)}</div>
                  <div style={{ marginTop: 4, color: 'var(--muted)' }}>Tot {formatDateTime(event.end)}</div>
                  <div style={{ marginTop: 8 }}>
                    <Link href={`/clients/${event.clientId}`} className="backlink">Ga naar cliënt →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
