import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import BookModal from '../components/BookModal.jsx';
import EventCard from '../components/EventCard.jsx';
import FilterBar, { EMPTY_FILTERS, toQuery } from '../components/FilterBar.jsx';
import Message from '../components/Message.jsx';
import { useNow } from '../hooks.js';

export default function Events() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [events, setEvents] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const now = useNow();

  const load = useCallback(async () => {
    const query = toQuery(filters);
    try {
      setEvents(await (Object.keys(query).length ? api.searchEvents(query) : api.events()));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [filters]);

  // Wait a moment after typing before searching.
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const book = async (tickets) => {
    try {
      await api.book(selected.id, tickets);
      setSuccess(`🎉 Booked ${tickets} ticket(s) for ${selected.name}. See them in My Bookings.`);
      setSelected(null);
    } finally {
      load(); // seat counts may have changed, even if the booking failed
    }
  };

  return (
    <>
      <h1 className="heading">Upcoming events</h1>
      <p className="mt-1 mb-6 text-slate-400">Find something to look forward to.</p>

      <FilterBar filters={filters} onChange={setFilters} />
      <Message tone="success">{success}</Message>
      <Message>{error}</Message>

      {events === null && !error && <p className="text-slate-400">Loading events…</p>}
      {events?.length === 0 && <p className="panel p-10 text-center text-slate-400">No events match your search. Try different filters.</p>}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <EventCard key={event.id} event={event} now={now} onBook={(e) => { setSuccess(''); setSelected(e); }} />
        ))}
      </div>

      {selected && <BookModal event={selected} onConfirm={book} onClose={() => setSelected(null)} />}
    </>
  );
}
