'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import nl from 'date-fns/locale/nl';

const DnDCalendar = withDragAndDrop(Calendar);

/* ---------- react-big-calendar localizer (NL) ---------- */
const locales = { nl };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1, locale: nl }),
  getDay,
  locales,
});

/* ======================================================= */
/* ===================  MODALS  ========================== */
/* ======================================================= */
function NieuwAfspraakModal({
  open,
  onClose,
  onCreate,
  start,
  end,
  clients,
  defaultClientId,
}) {
  const [titel, setTitel] = useState('');
  const [clientId, setClientId] = useState(defaultClientId || '');

  useEffect(() => {
    setTitel('');
    setClientId(defaultClientId || (clients[0]?.id ?? ''));
  }, [open, clients, defaultClientId]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>Nieuwe afspraak</h3>
        <div style={{ color: 'var(--muted)', marginBottom: 10 }}>
          {start?.toLocaleString?.('nl-NL')} – {end?.toLocaleString?.('nl-NL')}
        </div>

        <label>Titel</label>
        <input
          className="select"
          placeholder="Bijv. Intake"
          value={titel}
          onChange={(e) => setTitel(e.target.value)}
        />

        <label style={{ marginTop: 10 }}>Cliënt</label>
        <select
          className="select"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.id} {c.naam}
            </option>
          ))}
        </select>

        <div className="modal-actions">
          <button className="select" onClick={onClose}>
            Annuleren
          </button>
          <button
            className="select"
            style={{ background: 'var(--brand-green)', color: '#fff' }}
            onClick={() => onCreate({ titel, clientId: Number(clientId) })}
            disabled={!titel || !clientId}
          >
            Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}

function BevestigVerplaatsModal({ open, onClose, onConfirm, event, start, end }) {
  if (!open) return null;

  const van = event
    ? `${format(new Date(event.start), 'EEE d MMM HH:mm', { locale: nl })} – ${format(
        new Date(event.end),
        'HH:mm',
        { locale: nl }
      )}`
    : '';
  const naar = start
    ? `${format(new Date(start), 'EEE d MMM HH:mm', { locale: nl })} – ${format(
        new Date(end),
        'HH:mm',
        { locale: nl }
      )}`
    : '';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>Afspraak verplaatsen?</h3>
        <p style={{ marginTop: 0 }}>
          <strong>{event?.title}</strong>
          <br />
          <span className="badge">Van:</span> {van}
          <br />
          <span className="badge">Naar:</span> {naar}
        </p>
        <div className="modal-actions">
          <button className="select" onClick={onClose}>Nee, laat zo</button>
          <button
            className="select"
            style={{ background: 'var(--brand-green)', color: '#fff' }}
            onClick={onConfirm}
          >
            Ja, verplaatsen
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================================================= */
/* ====== Alleen titel tonen (geen tijd in event) ========= */
/* ======================================================= */
function OnlyTitleEvent({ event }) {
  // Geen title-attribute hier; we gebruiken tooltipAccessor voor hover.
  return <div className="rbc-event-inner">{event.title}</div>;
}

/* ======================================================= */
/* =====================  PAGINA  ======================== */
/* ======================================================= */
export default function AgendaPage() {
  const [dietisten, setDietisten] = useState([]);
  const [selectedDietistId, setSelectedDietistId] = useState(null);

  const [clients, setClients] = useState([]);
  const [events, setEvents] = useState([]);

  // nieuwe afspraak
  const [newOpen, setNewOpen] = useState(false);
  const [newSlot, setNewSlot] = useState({ start: null, end: null });

  // verplaatsen / resizen
  const [pendingMove, setPendingMove] = useState(null); // { event, start, end }

  /* ---------- laden van data ---------- */
  async function loadDietisten() {
    const res = await fetch('/api/dietisten');
    const data = await res.json();
    setDietisten(data);
    if (!selectedDietistId && data.length) setSelectedDietistId(data[0].id);
  }

  async function loadClients(dietistId) {
    if (!dietistId) return setClients([]);
    const res = await fetch(`/api/clients?dietistId=${dietistId}`);
    setClients(await res.json());
  }

  async function loadEvents(dietistId) {
    if (!dietistId) return setEvents([]);
    const res = await fetch(`/api/afspraken?dietistId=${dietistId}`);
    const list = await res.json();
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

  function openNewModal(start, end) {
    setNewSlot({ start, end });
    setNewOpen(true);
  }
  function closeNewModal() {
    setNewOpen(false);
  }
  async function createFromModal({ titel, clientId }) {
    await fetch('/api/afspraken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titel,
        start: newSlot.start,
        einde: newSlot.end,
        clientId,
        dietistId: selectedDietistId,
      }),
    });
    setNewOpen(false);
    loadEvents(selectedDietistId);
  }

  /* ---------- drag, drop & resize ---------- */
  function onEventDrop({ event, start, end, isAllDay }) {
    setPendingMove({ event, start, end, isAllDay });
  }
  function onEventResize({ event, start, end }) {
    setPendingMove({ event, start, end });
  }

  async function confirmMove() {
    if (!pendingMove?.event) return;
    await fetch(`/api/afspraken/${pendingMove.event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        start: pendingMove.start,
        einde: pendingMove.end,
      }),
    });
    setPendingMove(null);
    loadEvents(selectedDietistId);
  }
  function cancelMove() {
    setPendingMove(null);
  }

  /* ---------- rbc instellingen ---------- */
  const messages = {
    date: 'Datum',
    time: 'Tijd',
    event: 'Afspraak',
    allDay: 'Hele dag',
    week: 'week',
    work_week: 'werkweek',
    day: 'dag',
    month: 'maand',
    previous: '←',
    next: '→',
    yesterday: 'gisteren',
    tomorrow: 'morgen',
    today: 'vandaag',
    agenda: 'Agenda',
    noEventsInRange: 'Geen afspraken in dit bereik',
    showMore: (total) => `+${total} meer`,
  };

  // Tijdlabel verbergen in events
  const formats = {
    eventTimeRangeFormat: () => '',
    eventTimeRangeStartFormat: () => '',
    eventTimeRangeEndFormat: () => '',
  };

  const minTime = new Date();
  minTime.setHours(8, 0, 0, 0);
  const maxTime = new Date();
  maxTime.setHours(19, 0, 0, 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Agenda</h1>

        <div className="selection-dropdown">
          <label>Selecteer diëtist: </label>
          <select
            className="select"
            value={selectedDietistId || ''}
            onChange={(e) => setSelectedDietistId(Number(e.target.value))}
          >
            {dietisten.map((d) => (
              <option key={d.id} value={d.id}>
                {d.naam}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <DnDCalendar
          localizer={localizer}
          culture="nl"
          events={events}
          startAccessor="start"
          endAccessor="end"
          defaultView="week"
          views={['month', 'week', 'day', 'agenda']}
          step={30}
          timeslots={2}
          style={{ height: 680 }}
          messages={messages}
          formats={formats}
          min={minTime}
          max={maxTime}
          selectable
          onSelectSlot={(slot) => openNewModal(slot.start, slot.end)}
          components={{ event: OnlyTitleEvent }}
          tooltipAccessor={(e) =>
            `${format(new Date(e.start), 'HH:mm')} – ${format(new Date(e.end), 'HH:mm')}`
          }
          resizable
          onEventDrop={onEventDrop}
          onEventResize={onEventResize}
          draggableAccessor={() => true}
        />
      </div>

      <div style={{ marginTop: 10, color: 'var(--muted)' }}>
        <strong>Cliënten:</strong>{' '}
        {clients.length
          ? clients.map((c, i) => (
              <span key={c.id}>
                #{c.id} {c.naam}
                {i < clients.length - 1 ? ' · ' : ''}
              </span>
            ))
          : 'Geen cliënten'}
      </div>

      <NieuwAfspraakModal
        open={newOpen}
        onClose={closeNewModal}
        onCreate={createFromModal}
        start={newSlot.start}
        end={newSlot.end}
        clients={clients}
        defaultClientId={clients[0]?.id}
      />

      <BevestigVerplaatsModal
        open={!!pendingMove}
        onClose={cancelMove}
        onConfirm={confirmMove}
        event={pendingMove?.event}
        start={pendingMove?.start}
        end={pendingMove?.end}
      />
    </div>
  );
}
