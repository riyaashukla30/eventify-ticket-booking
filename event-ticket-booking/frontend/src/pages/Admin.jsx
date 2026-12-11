import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import EventForm from '../components/EventForm.jsx';
import Message from '../components/Message.jsx';
import Modal from '../components/Modal.jsx';
import SeatsForm from '../components/SeatsForm.jsx';
import { categoryStyle, dateTime, money } from '../utils.js';

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [dialog, setDialog] = useState(null); // { type: 'add' | 'edit' | 'seats', event }
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(
    () => api.searchEvents({ includePast: 'true' }).then(setEvents).catch((err) => setError(err.message)),
    [],
  );
  useEffect(() => { load(); }, [load]);

  const open = (type, event) => { setError(''); setSuccess(''); setDialog({ type, event }); };
  const close = () => setDialog(null);

  /** Runs an admin action, then closes the dialog and refreshes. Errors stay in the form. */
  const run = async (action, message) => {
    await action();
    close();
    setSuccess(message);
    load();
  };

  const remove = async (event) => {
    if (!window.confirm(`Delete ${event.name}?`)) return;
    setError('');
    setSuccess('');
    try {
      await run(() => api.deleteEvent(event.id), `Deleted ${event.name}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="heading">Manage events</h1>
        <button type="button" className="btn btn-primary" onClick={() => open('add')}>+ Add event</button>
      </div>
      <Message tone="success">{success}</Message>
      <Message>{error}</Message>

      <ul className="space-y-3">
        {events.map((event) => (
          <li key={event.id} className="panel flex flex-wrap items-center gap-4 p-4">
            <span className="text-3xl" aria-hidden="true">{categoryStyle(event.category).icon}</span>
            <div className="min-w-48 flex-1">
              <h2 className="font-bold">{event.name} <span className="ml-1 text-xs text-slate-500">{event.code}</span></h2>
              <p className="text-sm text-slate-400">{event.venue} · {dateTime(event.startsAt)}</p>
              <p className="text-sm text-slate-400">{money(event.price)} · {event.seatsAvailable} seats</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost" onClick={() => open('seats', event)}>Add seats</button>
              <button type="button" className="btn btn-ghost" onClick={() => open('edit', event)}>Edit</button>
              <button type="button" className="btn btn-danger" onClick={() => remove(event)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {dialog?.type === 'add' && (
        <Modal title="New event" onClose={close}>
          <EventForm onSave={(data) => run(() => api.createEvent(data), 'Event added')} />
        </Modal>
      )}
      {dialog?.type === 'edit' && (
        <Modal title="Edit event" onClose={close}>
          <EventForm event={dialog.event} onSave={(data) => run(() => api.updateEvent(dialog.event.id, data), 'Event updated')} />
        </Modal>
      )}
      {dialog?.type === 'seats' && (
        <Modal title={`Add seats · ${dialog.event.name}`} onClose={close}>
          <SeatsForm onSave={(seats) => run(() => api.addSeats(dialog.event.id, seats), `Added ${seats} seats`)} />
        </Modal>
      )}
    </>
  );
}
