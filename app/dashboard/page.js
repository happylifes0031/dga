'use client';

import { useEffect, useMemo, useState } from 'react';
import { Header } from '../components/header';
import '../styling/globals.css';


/* ======================================================= */
/* =====================  PAGINA  ======================== */
/* ======================================================= */
export default function AgendaPage() {
  const [dietisten, setDietisten] = useState([]);
  const [selectedDietistId, setSelectedDietistId] = useState(1);
  const [clients, setClients] = useState([]);


  /* ---------- laden van data ---------- */
  async function loadDietisten() {
    const res = await fetch(`http://localhost:8000/dietist`);
    const data = await res.json();
    console.log('diest data', data);
    setDietisten(data);
    if (!selectedDietistId && data.length) setSelectedDietistId(data[0].id);
  }

  async function loadClients(dietistId) {
    if (!dietistId) return setClients([]);
    const res = await fetch(`http://localhost:8000/clients?dietistId=${dietistId}`);
    const data = await res.json();
    console.log('selected by diest', data);
    setClients(data);
  }

  async function loadEvents(dietistId) {
    if (!dietistId) return setEvents([]);
    const res = await fetch(`http://localhost:8000/appointments?dietistId=${dietistId}`);
    const list = await res.json();
    console.log('list of appointments', list);
    setEvents(
      list.map((e) => ({
        id: e.id,
        title: e.titel,
        start: new Date(e.start),
        end: new Date(e.einde),
        clientId: e.clientId,
      }))
    );
  }

  useEffect(() => {
    loadDietisten();
  }, []);

  useEffect(() => {
    loadClients(selectedDietistId);
    loadEvents(selectedDietistId);
  }, [selectedDietistId]);

  /* ---------- helpers ---------- */
  useMemo(
    () => dietisten.find((d) => d.id === selectedDietistId) || null,
    [dietisten, selectedDietistId]
  );

  return (
    <html lang="nl">
      <body>
        <div className='page-wrapper'>
            <Header />
        </div>
        <div></div>
      </body>
    </html>
  );
}
