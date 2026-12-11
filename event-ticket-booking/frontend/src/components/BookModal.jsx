import { useState } from 'react';
import { dateTime, money } from '../utils.js';
import Message from './Message.jsx';
import Modal from './Modal.jsx';

export default function BookModal({ event, onConfirm, onClose }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm(tickets);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="mb-5 text-sm text-slate-400">{event.venue} · {dateTime(event.startsAt)}</p>
      <Message>{error}</Message>

      <span className="label">How many tickets?</span>
      <div className="flex items-center gap-4">
        <button type="button" aria-label="Fewer tickets" className="btn btn-ghost text-lg" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)}>−</button>
        <output className="font-display w-12 text-center text-3xl font-extrabold">{tickets}</output>
        <button type="button" aria-label="More tickets" className="btn btn-ghost text-lg" disabled={tickets >= event.seatsAvailable} onClick={() => setTickets(tickets + 1)}>+</button>
        <span className="text-sm text-slate-400">{event.seatsAvailable} available</span>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-white/15 pt-4">
        <span className="text-slate-400">Total</span>
        <span className="font-display text-2xl font-extrabold">{money(event.price * tickets)}</span>
      </div>

      <button type="button" className="btn btn-primary mt-5 w-full" disabled={busy} onClick={confirm}>
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
    </Modal>
  );
}
