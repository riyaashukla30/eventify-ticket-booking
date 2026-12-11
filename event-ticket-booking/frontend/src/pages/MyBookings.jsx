import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Message from '../components/Message.jsx';
import { useNow } from '../hooks.js';
import { canCancel, categoryStyle, dateTime, money } from '../utils.js';

function BookingRow({ booking, now, onCancel }) {
  const { icon, gradient } = categoryStyle(booking.event.category);
  const cancelled = booking.status === 'cancelled';

  return (
    <li className={`panel flex flex-col overflow-hidden sm:flex-row ${cancelled ? 'opacity-60' : ''}`}>
      <div className={`grid place-items-center bg-gradient-to-br ${gradient} px-7 py-4 text-4xl`} aria-hidden="true">{icon}</div>
      <div className="flex-1 p-5">
        <h2 className="font-display text-xl font-extrabold">{booking.event.name}</h2>
        <p className="text-sm text-slate-300">📍 {booking.event.venue} · 🗓️ {dateTime(booking.event.startsAt)}</p>
        <p className="mt-2 text-sm text-slate-400">
          {booking.tickets} ticket(s) · <strong className="text-white">{money(booking.totalPrice)}</strong> · booked {dateTime(booking.bookedAt)}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 p-5 sm:flex-col sm:justify-center">
        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${cancelled ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
          {booking.status}
        </span>
        {canCancel(booking, now) && (
          <button type="button" className="btn btn-danger" onClick={() => onCancel(booking)}>Cancel</button>
        )}
      </div>
    </li>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const now = useNow();

  const load = useCallback(() => api.myBookings().then(setBookings).catch((err) => setError(err.message)), []);
  useEffect(() => { load(); }, [load]);

  const cancel = async (booking) => {
    if (!window.confirm(`Cancel your booking for ${booking.event.name}?`)) return;
    setError('');
    try {
      await api.cancelBooking(booking.id);
    } catch (err) {
      setError(err.message);
    }
    load();
  };

  return (
    <>
      <h1 className="heading mb-6">My bookings</h1>
      <Message>{error}</Message>
      {bookings === null && !error && <p className="text-slate-400">Loading…</p>}
      {bookings?.length === 0 && (
        <p className="panel p-10 text-center text-slate-400">
          No bookings yet. <Link to="/" className="text-fuchsia-300 underline">Browse events</Link>
        </p>
      )}
      <ul className="space-y-4">
        {bookings?.map((booking) => <BookingRow key={booking.id} booking={booking} now={now} onCancel={cancel} />)}
      </ul>
    </>
  );
}
